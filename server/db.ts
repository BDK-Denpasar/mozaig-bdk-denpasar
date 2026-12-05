import Database from 'better-sqlite3';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  buildSeedAssessments,
  DEFAULT_WEIGHT_HASIL,
  FORMULA_NOTE,
  SEED_AREAS,
  SEED_INDICATORS,
  SEED_MILESTONES,
  SEED_QUARTERS,
  SEED_WBBM_REQUIREMENTS,
} from './seedData.ts';
import type {
  AreaCode,
  AreaDefinition,
  AreaSummaryMetric,
  CompletenessStatus,
  DashboardPayload,
  IndicatorStatus,
  IndicatorWithAssessment,
  LoginOption,
  LoginTargetCode,
  MilestoneRecord,
  PinAccountSummary,
  QuarterCode,
  QuarterFilter,
  QuarterlyReportDetail,
  QuarterlyReportRow,
  QuarterRecord,
  QuarterStatus,
  ReminderRecord,
  SessionUser,
  SettingsPayload,
  UserDirectoryEntry,
  UserRole,
  ValidationStatus,
  WbbmRequirement,
  WbbmReqStatus,
} from '../src/types/mozaig.ts';

const ENV_PIN_KEYS: Record<LoginTargetCode, string> = {
  AREA_1: 'MOZAIG_AREA_1_PIN',
  AREA_2: 'MOZAIG_AREA_2_PIN',
  AREA_3: 'MOZAIG_AREA_3_PIN',
  AREA_4: 'MOZAIG_AREA_4_PIN',
  AREA_5: 'MOZAIG_AREA_5_PIN',
  AREA_6: 'MOZAIG_AREA_6_PIN',
  ADMIN: 'MOZAIG_ADMIN_PIN',
};

const VALID_QUARTER_CODES: QuarterCode[] = ['TW1', 'TW2', 'TW3', 'TW4'];
const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

function resolveDbPath(): string {
  const baseDir = path.resolve(process.cwd(), 'data');
  const configured = process.env.MOZAIG_DB_PATH?.trim();
  if (configured) {
    const resolved = path.resolve(configured);
    const parent = path.dirname(resolved);
    fs.mkdirSync(parent, { recursive: true });
    return resolved;
  }
  fs.mkdirSync(baseDir, { recursive: true });
  return path.join(baseDir, 'mozaig.db');
}

export function hashPin(pin: string): { hash: string; salt: string } {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(pin, salt, 64).toString('hex');
  return { hash: derived, salt };
}

export function verifyPinHash(pin: string, expectedHash: string, salt: string): boolean {
  const derived = crypto.scryptSync(pin, salt, 64);
  const expectedBuf = Buffer.from(expectedHash, 'hex');
  if (derived.length !== expectedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(derived, expectedBuf);
}

function timingSafeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) {
    const dummy = Buffer.alloc(bufA.length);
    crypto.timingSafeEqual(bufA, dummy);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

function hashSessionToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function scoreToGrade(score: number): 'A' | 'B' | 'C' | 'D' {
  if (score >= 88) return 'A';
  if (score >= 63) return 'B';
  if (score >= 38) return 'C';
  return 'D';
}

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function round1(n: number): number {
  return Math.round((n + Number.EPSILON) * 10) / 10;
}

const dbPath = resolveDbPath();
export const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

function createSchema(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS areas (
      code TEXT PRIMARY KEY,
      roman TEXT NOT NULL,
      name TEXT NOT NULL,
      short_name TEXT NOT NULL,
      description TEXT NOT NULL,
      weight_pengungkit REAL NOT NULL,
      weight_reform REAL NOT NULL,
      sort_order INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS area_pins (
      code TEXT PRIMARY KEY,
      roman TEXT NOT NULL,
      label TEXT NOT NULL,
      pin_hash TEXT NOT NULL,
      pin_salt TEXT NOT NULL,
      is_default_pin INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT,
      updated_by TEXT
    );

    -- Structured to expand seamlessly to official per-employee email/NIP/password login
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('koordinator', 'ketua_tim')),
      area_code TEXT NOT NULL,
      email TEXT UNIQUE,
      nip TEXT UNIQUE,
      password_hash TEXT,
      password_salt TEXT,
      auth_provider TEXT NOT NULL DEFAULT 'pin' CHECK(auth_provider IN ('pin', 'email')),
      is_active INTEGER NOT NULL DEFAULT 1,
      last_login_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_users_area_name ON users(area_code, full_name);

    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      role TEXT NOT NULL,
      area_code TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS indicators (
      id TEXT PRIMARY KEY,
      area_code TEXT NOT NULL,
      number_in_area INTEGER NOT NULL,
      title TEXT NOT NULL,
      criteria TEXT NOT NULL,
      best_practice_ref TEXT NOT NULL,
      FOREIGN KEY (area_code) REFERENCES areas(code) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS quarters (
      code TEXT PRIMARY KEY CHECK(code IN ('TW1', 'TW2', 'TW3', 'TW4')),
      label TEXT NOT NULL,
      period TEXT NOT NULL,
      year INTEGER NOT NULL,
      target_pct REAL NOT NULL,
      deadline_date TEXT NOT NULL,
      status TEXT NOT NULL CHECK(status IN ('belum_mulai', 'berjalan', 'selesai')),
      manual_hasil_bersih REAL NOT NULL DEFAULT 0,
      manual_hasil_layanan REAL NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS assessments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      indicator_id TEXT NOT NULL,
      quarter_code TEXT NOT NULL,
      status TEXT NOT NULL CHECK(status IN ('ya', 'proses', 'belum', 'tidak_berlaku')),
      score REAL NOT NULL CHECK(score >= 0 AND score <= 100),
      reform_score REAL NOT NULL CHECK(reform_score >= 0 AND reform_score <= 100),
      evidence_note TEXT NOT NULL DEFAULT '',
      follow_up_note TEXT NOT NULL DEFAULT '',
      validation_status TEXT NOT NULL DEFAULT 'menunggu' CHECK(validation_status IN ('menunggu', 'tervalidasi', 'revisi')),
      validator_note TEXT NOT NULL DEFAULT '',
      validated_by TEXT,
      validated_at TEXT,
      updated_by TEXT NOT NULL,
      updated_by_user_id INTEGER,
      updated_at TEXT NOT NULL,
      UNIQUE(indicator_id, quarter_code),
      FOREIGN KEY (indicator_id) REFERENCES indicators(id) ON DELETE CASCADE,
      FOREIGN KEY (quarter_code) REFERENCES quarters(code) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_assessments_quarter ON assessments(quarter_code);

    CREATE TABLE IF NOT EXISTS milestones (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      stage_order INTEGER NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      quarter_code TEXT NOT NULL,
      schedule_date TEXT NOT NULL,
      pic TEXT NOT NULL,
      status TEXT NOT NULL CHECK(status IN ('belum_mulai', 'berjalan', 'selesai')),
      updated_at TEXT
    );

    CREATE TABLE IF NOT EXISTS reminders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      quarter_code TEXT NOT NULL,
      target_area TEXT NOT NULL,
      remind_date TEXT NOT NULL,
      message_text TEXT NOT NULL,
      created_by TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (quarter_code) REFERENCES quarters(code) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS wbbm_requirements (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL,
      title TEXT NOT NULL,
      threshold TEXT NOT NULL,
      current_value TEXT NOT NULL,
      status TEXT NOT NULL CHECK(status IN ('terpenuhi', 'proses', 'perhatian')),
      note TEXT NOT NULL DEFAULT '',
      updated_at TEXT
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT
    );
  `);
}

function getInitialTrialPin(index: number, isAdmin: boolean): string {
  const digit = isAdmin ? '9' : String(index);
  return digit.repeat(4);
}

function seedDatabaseIfEmpty(): void {
  const areaCount = (db.prepare('SELECT COUNT(*) AS c FROM areas').get() as { c: number }).c;
  if (areaCount > 0) {
    return;
  }

  const now = new Date().toISOString();

  const insertAll = db.transaction(() => {
    const insertArea = db.prepare(`
      INSERT INTO areas (code, roman, name, short_name, description, weight_pengungkit, weight_reform, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const a of SEED_AREAS) {
      insertArea.run(
        a.code,
        a.roman,
        a.name,
        a.shortName,
        a.description,
        a.weightPengungkit,
        a.weightReform,
        a.sortOrder
      );
    }

    const insertPin = db.prepare(`
      INSERT INTO area_pins (code, roman, label, pin_hash, pin_salt, is_default_pin, updated_at, updated_by)
      VALUES (?, ?, ?, ?, ?, 1, ?, 'Sistem Awal')
    `);
    SEED_AREAS.forEach((a, idx) => {
      const trial = getInitialTrialPin(idx + 1, false);
      const { hash, salt } = hashPin(trial);
      insertPin.run(a.code, a.roman, `Area ${a.roman} - ${a.name}`, hash, salt, now);
    });
    const adminTrial = getInitialTrialPin(9, true);
    const adminHashed = hashPin(adminTrial);
    insertPin.run('ADMIN', 'ZI', 'Ketua Tim ZI / Admin', adminHashed.hash, adminHashed.salt, now);

    const insertIndicator = db.prepare(`
      INSERT INTO indicators (id, area_code, number_in_area, title, criteria, best_practice_ref)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    for (const ind of SEED_INDICATORS) {
      insertIndicator.run(
        ind.id,
        ind.areaCode,
        ind.numberInArea,
        ind.title,
        ind.criteria,
        ind.bestPracticeRef
      );
    }

    const insertQuarter = db.prepare(`
      INSERT INTO quarters (code, label, period, year, target_pct, deadline_date, status, manual_hasil_bersih, manual_hasil_layanan)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const q of SEED_QUARTERS) {
      insertQuarter.run(
        q.code,
        q.label,
        q.period,
        q.year,
        q.targetPct,
        q.deadlineDate,
        q.status,
        q.manualHasilBersih,
        q.manualHasilLayanan
      );
    }

    const insertMilestone = db.prepare(`
      INSERT INTO milestones (stage_order, title, description, quarter_code, schedule_date, pic, status, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const m of SEED_MILESTONES) {
      insertMilestone.run(
        m.stageOrder,
        m.title,
        m.description,
        m.quarterCode,
        m.scheduleDate,
        m.pic,
        m.status,
        now
      );
    }

    const insertWbbm = db.prepare(`
      INSERT INTO wbbm_requirements (id, code, title, threshold, current_value, status, note, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const w of SEED_WBBM_REQUIREMENTS) {
      insertWbbm.run(w.id, w.code, w.title, w.threshold, w.currentValue, w.status, w.note, now);
    }

    const insertSetting = db.prepare(`
      INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?)
    `);
    insertSetting.run('weight_hasil', String(DEFAULT_WEIGHT_HASIL), now);
    insertSetting.run('hasil_mode', 'auto', now);
    insertSetting.run('year', '2026', now);

    // Seed known coordinator directory entries (PIN auth, ready for future email/NIP migration)
    const insertUser = db.prepare(`
      INSERT INTO users (full_name, role, area_code, email, nip, auth_provider, last_login_at, created_at)
      VALUES (?, ?, ?, NULL, NULL, 'pin', ?, ?)
    `);
    const seedUsers: Array<[string, UserRole, LoginTargetCode, string]> = [
      ['Dr. H. Ahmad Fauzi, M.Ag.', 'ketua_tim', 'ADMIN', '2026-12-04T08:00:00.000Z'],
      ['I Made Suardika, M.Pd.', 'koordinator', 'AREA_1', '2026-12-04T06:25:00.000Z'],
      ['Ni Luh Putu Ratna Dewi, S.Kom.', 'koordinator', 'AREA_2', '2026-12-04T04:15:00.000Z'],
      ['I Wayan Gede Mahendra, S.Sos.', 'koordinator', 'AREA_3', '2026-12-01T09:25:00.000Z'],
      ['Ni Ketut Sri Wahyuni, S.E., M.Si.', 'koordinator', 'AREA_4', '2026-12-04T05:00:00.000Z'],
      ['Drs. I Nyoman Budiarta', 'koordinator', 'AREA_5', '2026-09-28T14:20:00.000Z'],
      ['Ida Ayu Komang Kartika, M.A.', 'koordinator', 'AREA_6', '2026-12-04T07:40:00.000Z'],
    ];
    for (const [name, role, code, lastLogin] of seedUsers) {
      insertUser.run(name, role, code, lastLogin, now);
    }

    // Seed realistic quarterly assessments
    const insertAssessment = db.prepare(`
      INSERT INTO assessments (
        indicator_id, quarter_code, status, score, reform_score,
        evidence_note, follow_up_note, validation_status, validator_note,
        validated_by, validated_at, updated_by, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const a of buildSeedAssessments()) {
      insertAssessment.run(
        a.indicatorId,
        a.quarterCode,
        a.status,
        a.score,
        a.reformScore,
        a.evidenceNote,
        a.followUpNote,
        a.validationStatus,
        a.validatorNote,
        a.validatedBy,
        a.validatedBy ? a.updatedAt : null,
        a.updatedBy,
        a.updatedAt
      );
    }

    // Seed initial helpful copyable reminder for TW IV
    db.prepare(`
      INSERT INTO reminders (quarter_code, target_area, remind_date, message_text, created_by, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      'TW4',
      'Area V - Penguatan Pengawasan',
      '2026-12-10',
      'Yth. Koordinator Area V (Penguatan Pengawasan) Tim ZI BDK Denpasar.\n\nMengingatkan bahwa pengisian Self-Assessment MOZAIG untuk Triwulan IV (Okt–Des 2026) masih tercatat 0% (0/7 indikator). Mohon segera melengkapi status, nilai pemenuhan, nilai reform, catatan bukti, dan tindak lanjut sebelum batas waktu 20 Desember 2026.\n\nTerima kasih atas komitmen bersama menuju WBBM.\nKetua Tim ZI BDK Denpasar',
      'Dr. H. Ahmad Fauzi, M.Ag.',
      '2026-12-04T08:05:00.000Z'
    );
  });

  insertAll();
}

createSchema();
seedDatabaseIfEmpty();

// Clean up expired sessions periodically
export function purgeExpiredSessions(): void {
  db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(Date.now());
}

export function getLoginOptions(): LoginOption[] {
  const areaRows = db
    .prepare(
      `SELECT a.code, a.roman, a.name, a.short_name, COUNT(i.id) AS indicator_count
       FROM areas a
       LEFT JOIN indicators i ON i.area_code = a.code
       GROUP BY a.code
       ORDER BY a.sort_order ASC`
    )
    .all() as Array<{
    code: AreaCode;
    roman: string;
    name: string;
    short_name: string;
    indicator_count: number;
  }>;

  const options: LoginOption[] = areaRows.map((a) => ({
    code: a.code,
    roman: a.roman,
    title: `Area ${a.roman}`,
    fullLabel: `Area ${a.roman} - ${a.name}`,
    subtitle: a.name,
    indicatorCount: a.indicator_count,
    isAdmin: false,
  }));

  options.push({
    code: 'ADMIN',
    roman: 'ZI',
    title: 'Ketua Tim ZI',
    fullLabel: 'Ketua Tim ZI / Admin',
    subtitle: 'Validasi semua area, dashboard & pengaturan',
    indicatorCount: 36,
    isAdmin: true,
  });

  return options;
}

export function getAreaLabel(code: LoginTargetCode): {
  roman: string;
  name: string;
  fullLabel: string;
  headerIdentity: string;
} {
  if (code === 'ADMIN') {
    return {
      roman: 'ZI',
      name: 'Ketua Tim ZI / Admin',
      fullLabel: 'Ketua Tim ZI / Admin',
      headerIdentity: 'Anda masuk sebagai Ketua Tim ZI / Admin',
    };
  }
  const row = db
    .prepare('SELECT roman, name FROM areas WHERE code = ?')
    .get(code) as { roman: string; name: string } | undefined;
  if (!row) {
    throw new Error('Area tidak ditemukan');
  }
  return {
    roman: row.roman,
    name: row.name,
    fullLabel: `Area ${row.roman} - ${row.name}`,
    headerIdentity: `Anda masuk sebagai Koordinator Area ${row.roman}`,
  };
}

export function authenticateWithPin(
  areaCode: LoginTargetCode,
  fullName: string,
  pin: string
): { ok: true; token: string; user: SessionUser } | { ok: false; error: string } {
  const pinRow = db
    .prepare('SELECT code, label, pin_hash, pin_salt FROM area_pins WHERE code = ?')
    .get(areaCode) as
    | { code: LoginTargetCode; label: string; pin_hash: string; pin_salt: string }
    | undefined;

  if (!pinRow) {
    return { ok: false, error: 'Area tujuan tidak ditemukan.' };
  }

  const envVarName = ENV_PIN_KEYS[areaCode];
  const envPin = process.env[envVarName]?.trim();

  const isValid = envPin
    ? timingSafeStringEqual(pin, envPin)
    : verifyPinHash(pin, pinRow.pin_hash, pinRow.pin_salt);

  if (!isValid) {
    return {
      ok: false,
      error: `PIN SALAH untuk ${pinRow.label}`,
    };
  }

  const cleanName = fullName.trim().replace(/\s+/g, ' ');
  const role: UserRole = areaCode === 'ADMIN' ? 'ketua_tim' : 'koordinator';
  const now = new Date().toISOString();

  const existing = db
    .prepare(
      `SELECT id, email, nip, auth_provider FROM users
       WHERE lower(full_name) = lower(?) AND area_code = ? AND role = ?
       LIMIT 1`
    )
    .get(cleanName, areaCode, role) as
    | { id: number; email: string | null; nip: string | null; auth_provider: 'pin' | 'email' }
    | undefined;

  let userId: number;
  let email: string | null = null;
  let nip: string | null = null;
  let authProvider: 'pin' | 'email' = 'pin';

  if (existing) {
    userId = existing.id;
    email = existing.email;
    nip = existing.nip;
    authProvider = existing.auth_provider;
    db.prepare('UPDATE users SET full_name = ?, last_login_at = ? WHERE id = ?').run(
      cleanName,
      now,
      userId
    );
  } else {
    const inserted = db
      .prepare(
        `INSERT INTO users (full_name, role, area_code, auth_provider, last_login_at, created_at)
         VALUES (?, ?, ?, 'pin', ?, ?)`
      )
      .run(cleanName, role, areaCode, now, now);
    userId = Number(inserted.lastInsertRowid);
  }

  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = Date.now() + SESSION_TTL_MS;

  db.prepare(
    `INSERT INTO sessions (token_hash, user_id, role, area_code, expires_at, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(tokenHash, userId, role, areaCode, expiresAt, now);

  const label = getAreaLabel(areaCode);

  return {
    ok: true,
    token: rawToken,
    user: {
      id: userId,
      fullName: cleanName,
      role,
      areaCode,
      areaRoman: label.roman,
      areaName: label.name,
      headerIdentity: label.headerIdentity,
      email,
      nip,
      authProvider,
    },
  };
}

export function resolveSessionToken(rawToken: string): SessionUser | null {
  if (!rawToken || rawToken.length < 32) return null;
  const tokenHash = hashSessionToken(rawToken);
  const row = db
    .prepare(
      `SELECT s.expires_at, u.id, u.full_name, u.role, u.area_code, u.email, u.nip, u.auth_provider, u.is_active
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ?`
    )
    .get(tokenHash) as
    | {
        expires_at: number;
        id: number;
        full_name: string;
        role: UserRole;
        area_code: LoginTargetCode;
        email: string | null;
        nip: string | null;
        auth_provider: 'pin' | 'email';
        is_active: number;
      }
    | undefined;

  if (!row || row.is_active !== 1 || row.expires_at < Date.now()) {
    if (row && row.expires_at < Date.now()) {
      db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash);
    }
    return null;
  }

  const label = getAreaLabel(row.area_code);
  return {
    id: row.id,
    fullName: row.full_name,
    role: row.role,
    areaCode: row.area_code,
    areaRoman: label.roman,
    areaName: label.name,
    headerIdentity: label.headerIdentity,
    email: row.email,
    nip: row.nip,
    authProvider: row.auth_provider,
  };
}

export function revokeSessionToken(rawToken: string): void {
  if (!rawToken) return;
  db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hashSessionToken(rawToken));
}

function getSetting(key: string, fallback: string): string {
  const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key) as
    | { value: string }
    | undefined;
  return row ? row.value : fallback;
}

export function getAreas(): AreaDefinition[] {
  const rows = db
    .prepare(
      `SELECT a.code, a.roman, a.name, a.short_name, a.description,
              a.weight_pengungkit, a.weight_reform, a.sort_order,
              COUNT(i.id) AS indicator_count
       FROM areas a
       LEFT JOIN indicators i ON i.area_code = a.code
       GROUP BY a.code
       ORDER BY a.sort_order ASC`
    )
    .all() as Array<{
    code: AreaCode;
    roman: string;
    name: string;
    short_name: string;
    description: string;
    weight_pengungkit: number;
    weight_reform: number;
    sort_order: number;
    indicator_count: number;
  }>;

  return rows.map((r) => ({
    code: r.code,
    roman: r.roman,
    name: r.name,
    shortName: r.short_name,
    description: r.description,
    indicatorCount: r.indicator_count,
    weightPengungkit: r.weight_pengungkit,
    weightReform: r.weight_reform,
    sortOrder: r.sort_order,
  }));
}

export function getActiveQuarterCode(): QuarterCode {
  const running = db
    .prepare("SELECT code FROM quarters WHERE status = 'berjalan' ORDER BY code DESC LIMIT 1")
    .get() as { code: QuarterCode } | undefined;
  return running ? running.code : 'TW4';
}

interface RawAssessmentRow {
  id: number;
  indicator_id: string;
  area_code: AreaCode;
  quarter_code: QuarterCode;
  status: IndicatorStatus;
  score: number;
  reform_score: number;
  evidence_note: string;
  follow_up_note: string;
  validation_status: ValidationStatus;
  validator_note: string;
  validated_by: string | null;
  validated_at: string | null;
  updated_by: string;
  updated_at: string;
}

function computeQuarterMetrics(
  quarterCodes: QuarterCode[],
  caller: SessionUser
): {
  areas: AreaSummaryMetric[];
  totals: DashboardPayload['totals'];
  weightPengungkitTotal: number;
  weightReformTotal: number;
  weightHasilTotal: number;
  hasilMode: 'auto' | 'manual';
} {
  const areas = getAreas();
  const weightHasilTotal = Number(getSetting('weight_hasil', String(DEFAULT_WEIGHT_HASIL))) || 10;
  const hasilMode = (getSetting('hasil_mode', 'auto') === 'manual' ? 'manual' : 'auto') as
    | 'auto'
    | 'manual';

  const placeholders = quarterCodes.map(() => '?').join(',');
  const rawRows = db
    .prepare(
      `SELECT asmt.*, i.area_code
       FROM assessments asmt
       JOIN indicators i ON i.id = asmt.indicator_id
       WHERE asmt.quarter_code IN (${placeholders})`
    )
    .all(...quarterCodes) as RawAssessmentRow[];

  const qCount = quarterCodes.length;
  const totalBaseIndicators = areas.reduce((s, a) => s + a.indicatorCount, 0);
  const weightPengungkitTotal = round2(areas.reduce((s, a) => s + a.weightPengungkit, 0));
  const weightReformTotal = round2(areas.reduce((s, a) => s + a.weightReform, 0));

  const distinctRespondentsAll = new Set<string>();
  let totalFilledSlots = 0;
  let totalValidated = 0;
  let totalRevisi = 0;
  let totalMenunggu = 0;
  let sudahLengkapAreas = 0;
  let belumLengkapAreas = 0;
  let belumAdaAreas = 0;
  let sudahLengkapInd = 0;
  let belumLengkapInd = 0;
  let belumAdaInd = 0;

  const areaMetrics: AreaSummaryMetric[] = areas.map((area) => {
    const areaRows = rawRows.filter((r) => r.area_code === area.code);
    const totalSlotsForArea = area.indicatorCount * qCount;
    const respondents = new Set<string>();

    let yaCount = 0;
    let prosesCount = 0;
    let belumCount = 0;
    let tbCount = 0;
    let validatedCount = 0;
    let revisiCount = 0;
    let menungguCount = 0;
    let sumScore = 0;
    let sumReform = 0;
    let lastUpdatedAt: string | null = null;

    for (const r of areaRows) {
      respondents.add(r.updated_by.trim().toLowerCase());
      distinctRespondentsAll.add(`${r.area_code}:${r.updated_by.trim().toLowerCase()}`);

      if (r.status === 'ya') yaCount++;
      else if (r.status === 'proses') prosesCount++;
      else if (r.status === 'belum') belumCount++;
      else if (r.status === 'tidak_berlaku') tbCount++;

      if (r.validation_status === 'tervalidasi') validatedCount++;
      else if (r.validation_status === 'revisi') revisiCount++;
      else menungguCount++;

      if (r.status !== 'tidak_berlaku') {
        sumScore += r.score;
        sumReform += r.reform_score;
      }

      if (!lastUpdatedAt || r.updated_at > lastUpdatedAt) {
        lastUpdatedAt = r.updated_at;
      }
    }

    const filledCount = areaRows.length;
    totalFilledSlots += filledCount;
    totalValidated += validatedCount;
    totalRevisi += revisiCount;
    totalMenunggu += menungguCount;

    // Indicator-level rekap:
    // Sudah Lengkap = status 'ya' or 'tidak_berlaku'
    // Belum Lengkap = status 'proses' or 'belum'
    // Belum Ada = unfilled
    sudahLengkapInd += yaCount + tbCount;
    belumLengkapInd += prosesCount + belumCount;
    belumAdaInd += Math.max(0, totalSlotsForArea - filledCount);

    const applicableCount = Math.max(0, totalSlotsForArea - tbCount);
    const completenessPct =
      totalSlotsForArea > 0 ? round1((filledCount / totalSlotsForArea) * 100) : 0;

    // LKE % Pemenuhan & % Reform computed against all applicable indicator slots so unfilled slots = 0
    const pemenuhanPct = applicableCount > 0 ? round1(sumScore / applicableCount) : 0;
    const reformPct = applicableCount > 0 ? round1(sumReform / applicableCount) : 0;

    const scorePengungkit = round2((pemenuhanPct / 100) * area.weightPengungkit);
    const scoreReform = round2((reformPct / 100) * area.weightReform);
    const scoreTotalArea = round2(scorePengungkit + scoreReform);
    const maxTotalArea = round2(area.weightPengungkit + area.weightReform);

    let completenessStatus: CompletenessStatus;
    let completenessLabel: string;
    if (filledCount === 0) {
      completenessStatus = 'belum_ada';
      completenessLabel = 'Belum Mengisi - Segera Tindak Lanjut';
      belumAdaAreas++;
    } else if (filledCount < totalSlotsForArea) {
      completenessStatus = 'belum_lengkap';
      completenessLabel = 'Belum Lengkap';
      belumLengkapAreas++;
    } else {
      completenessStatus = 'sudah_lengkap';
      completenessLabel = 'Sudah Lengkap';
      sudahLengkapAreas++;
    }

    return {
      code: area.code,
      roman: area.roman,
      name: area.name,
      shortName: area.shortName,
      totalIndicators: totalSlotsForArea,
      filledCount,
      applicableCount,
      respondentCount: respondents.size,
      yaCount,
      prosesCount,
      belumCount,
      tidakBerlakuCount: tbCount,
      validatedCount,
      revisiCount,
      menungguCount,
      completenessPct,
      completenessStatus,
      completenessLabel,
      pemenuhanPct,
      reformPct,
      weightPengungkit: area.weightPengungkit,
      weightReform: area.weightReform,
      scorePengungkit,
      scoreReform,
      scoreTotalArea,
      maxTotalArea,
      canViewDetail: caller.role === 'ketua_tim' || caller.areaCode === area.code,
      lastUpdatedAt,
    };
  });

  const nilaiPengungkit = round2(areaMetrics.reduce((s, a) => s + a.scorePengungkit, 0));
  const nilaiReform = round2(areaMetrics.reduce((s, a) => s + a.scoreReform, 0));

  let nilaiHasil = 0;
  if (hasilMode === 'manual') {
    const qRows = db
      .prepare(
        `SELECT manual_hasil_bersih, manual_hasil_layanan FROM quarters WHERE code IN (${placeholders})`
      )
      .all(...quarterCodes) as Array<{
      manual_hasil_bersih: number;
      manual_hasil_layanan: number;
    }>;
    if (qRows.length > 0) {
      const avgBersih = qRows.reduce((s, r) => s + r.manual_hasil_bersih, 0) / qRows.length;
      const avgLayanan = qRows.reduce((s, r) => s + r.manual_hasil_layanan, 0) / qRows.length;
      nilaiHasil = round2(((avgBersih * 0.5 + avgLayanan * 0.5) / 100) * weightHasilTotal);
    }
  } else {
    // Auto Komponen Hasil derived strictly from weighted LKE formula of outcome-driving areas (IV, V, VI)
    const outcomeAreas = areaMetrics.filter((a) =>
      ['AREA_4', 'AREA_5', 'AREA_6'].includes(a.code)
    );
    const maxOutcome = outcomeAreas.reduce((s, a) => s + a.maxTotalArea, 0);
    const actualOutcome = outcomeAreas.reduce((s, a) => s + a.scoreTotalArea, 0);
    nilaiHasil = maxOutcome > 0 ? round2((actualOutcome / maxOutcome) * weightHasilTotal) : 0;
  }

  const nilaiTotal = round2(nilaiPengungkit + nilaiReform + nilaiHasil);

  const avgPemenuhanPct =
    weightPengungkitTotal > 0 ? round1((nilaiPengungkit / weightPengungkitTotal) * 100) : 0;
  const avgReformPct =
    weightReformTotal > 0 ? round1((nilaiReform / weightReformTotal) * 100) : 0;

  return {
    areas: areaMetrics,
    weightPengungkitTotal,
    weightReformTotal,
    weightHasilTotal,
    hasilMode,
    totals: {
      totalIndicators: totalBaseIndicators,
      totalSlots: totalBaseIndicators * qCount,
      filledIndicators: totalFilledSlots,
      sudahLengkapCount: sudahLengkapInd,
      belumLengkapCount: belumLengkapInd,
      belumAdaCount: belumAdaInd,
      sudahLengkapAreas,
      belumLengkapAreas,
      belumAdaAreas,
      totalRespondents: distinctRespondentsAll.size,
      avgPemenuhanPct,
      avgReformPct,
      nilaiPengungkit,
      nilaiReform,
      nilaiHasil,
      nilaiTotal,
      validatedCount: totalValidated,
      revisiCount: totalRevisi,
      menungguCount: totalMenunggu,
    },
  };
}

export function getWbbmRequirements(): WbbmRequirement[] {
  const rows = db
    .prepare('SELECT id, code, title, threshold, current_value, status, note, updated_at FROM wbbm_requirements')
    .all() as Array<{
    id: string;
    code: string;
    title: string;
    threshold: string;
    current_value: string;
    status: WbbmReqStatus;
    note: string;
    updated_at: string | null;
  }>;
  return rows.map((r) => ({
    id: r.id,
    code: r.code,
    title: r.title,
    threshold: r.threshold,
    currentValue: r.current_value,
    status: r.status,
    note: r.note,
    updatedAt: r.updated_at,
  }));
}

export function updateWbbmRequirement(
  id: string,
  payload: { status: WbbmReqStatus; currentValue: string; note: string }
): WbbmRequirement | null {
  const now = new Date().toISOString();
  const res = db
    .prepare(
      `UPDATE wbbm_requirements
       SET status = ?, current_value = ?, note = ?, updated_at = ?
       WHERE id = ?`
    )
    .run(payload.status, payload.currentValue.trim(), payload.note.trim(), now, id);
  if (res.changes === 0) return null;
  return getWbbmRequirements().find((w) => w.id === id) ?? null;
}

export function getDashboardData(quarterFilter: QuarterFilter, caller: SessionUser): DashboardPayload {
  const activeQuarterCode = getActiveQuarterCode();
  const year = Number(getSetting('year', '2026')) || 2026;
  const targetCodes: QuarterCode[] =
    quarterFilter === 'ALL' ? [...VALID_QUARTER_CODES] : [quarterFilter];

  const computed = computeQuarterMetrics(targetCodes, caller);

  const qRows = db
    .prepare(
      'SELECT code, label, period, target_pct, status FROM quarters ORDER BY code ASC'
    )
    .all() as Array<{
    code: QuarterCode;
    label: string;
    period: string;
    target_pct: number;
    status: QuarterStatus;
  }>;

  const targetVsRealisasi = qRows.map((q) => {
    const qMetric = computeQuarterMetrics([q.code], caller);
    const realisasiPct = qMetric.totals.avgPemenuhanPct;
    return {
      quarterCode: q.code,
      label: q.label,
      period: q.period,
      targetPct: q.target_pct,
      realisasiPct,
      selisihPct: round1(realisasiPct - q.target_pct),
      status: q.status,
      isSelected: quarterFilter === 'ALL' ? q.code === activeQuarterCode : q.code === quarterFilter,
    };
  });

  let currentTarget: DashboardPayload['currentTarget'];
  if (quarterFilter === 'ALL') {
    const avgTarget = round1(
      targetVsRealisasi.reduce((s, r) => s + r.targetPct, 0) / targetVsRealisasi.length
    );
    const real = computed.totals.avgPemenuhanPct;
    currentTarget = {
      label: 'Rata-rata Semua TW (2026)',
      targetPct: avgTarget,
      realisasiPct: real,
      selisihPct: round1(real - avgTarget),
    };
  } else {
    const found = targetVsRealisasi.find((t) => t.quarterCode === quarterFilter)!;
    currentTarget = {
      label: `${found.label} (${found.period})`,
      targetPct: found.targetPct,
      realisasiPct: found.realisasiPct,
      selisihPct: found.selisihPct,
    };
  }

  // Always check unfilled areas in the selected view (or active quarter if ALL)
  const warningSource =
    quarterFilter === 'ALL'
      ? computeQuarterMetrics([activeQuarterCode], caller).areas
      : computed.areas;

  const unfilledAreasWarning = warningSource
    .filter((a) => a.filledCount === 0)
    .map((a) => ({ code: a.code, roman: a.roman, name: a.name }));

  return {
    quarterFilter,
    activeQuarterCode,
    year,
    hasilMode: computed.hasilMode,
    weightPengungkitTotal: computed.weightPengungkitTotal,
    weightReformTotal: computed.weightReformTotal,
    weightHasilTotal: computed.weightHasilTotal,
    totals: computed.totals,
    currentTarget,
    targetVsRealisasi,
    areas: computed.areas,
    unfilledAreasWarning,
    wbbmRequirements: getWbbmRequirements(),
    formulaNote: FORMULA_NOTE,
  };
}

export function getAreaAssessments(
  areaCode: AreaCode,
  quarterCode: QuarterCode,
  caller: SessionUser
): {
  area: AreaDefinition;
  summary: AreaSummaryMetric;
  quarterCode: QuarterCode;
  overallTotals: DashboardPayload['totals'];
  indicators: IndicatorWithAssessment[];
} {
  const area = getAreas().find((a) => a.code === areaCode);
  if (!area) {
    throw new Error('Area tidak ditemukan');
  }

  const indRows = db
    .prepare(
      `SELECT i.id, i.area_code, i.number_in_area, i.title, i.criteria, i.best_practice_ref,
              a.id AS asmt_id, a.status, a.score, a.reform_score, a.evidence_note, a.follow_up_note,
              a.validation_status, a.validator_note, a.validated_by, a.validated_at, a.updated_by, a.updated_at
       FROM indicators i
       LEFT JOIN assessments a
         ON a.indicator_id = i.id AND a.quarter_code = ?
       WHERE i.area_code = ?
       ORDER BY i.number_in_area ASC`
    )
    .all(quarterCode, areaCode) as Array<{
    id: string;
    area_code: AreaCode;
    number_in_area: number;
    title: string;
    criteria: string;
    best_practice_ref: string;
    asmt_id: number | null;
    status: IndicatorStatus | null;
    score: number | null;
    reform_score: number | null;
    evidence_note: string | null;
    follow_up_note: string | null;
    validation_status: ValidationStatus | null;
    validator_note: string | null;
    validated_by: string | null;
    validated_at: string | null;
    updated_by: string | null;
    updated_at: string | null;
  }>;

  const indicators: IndicatorWithAssessment[] = indRows.map((r) => {
    const isFilled = r.asmt_id !== null;
    const score = r.score ?? 0;
    const reformScore = r.reform_score ?? 0;
    return {
      id: r.id,
      areaCode: r.area_code,
      numberInArea: r.number_in_area,
      title: r.title,
      criteria: r.criteria,
      bestPracticeRef: r.best_practice_ref,
      assessment: {
        id: r.asmt_id,
        quarterCode,
        status: r.status,
        score,
        reformScore,
        grade: isFilled && r.status !== 'tidak_berlaku' ? scoreToGrade(score) : null,
        evidenceNote: r.evidence_note ?? '',
        followUpNote: r.follow_up_note ?? '',
        validationStatus: r.validation_status ?? 'menunggu',
        validatorNote: r.validator_note ?? '',
        validatedBy: r.validated_by,
        validatedAt: r.validated_at,
        updatedBy: r.updated_by,
        updatedAt: r.updated_at,
        isFilled,
      },
    };
  });

  const computed = computeQuarterMetrics([quarterCode], caller);
  const summary = computed.areas.find((a) => a.code === areaCode)!;

  return {
    area,
    summary,
    quarterCode,
    overallTotals: computed.totals,
    indicators,
  };
}

export function getIndicatorAreaCode(indicatorId: string): AreaCode | null {
  const row = db
    .prepare('SELECT area_code FROM indicators WHERE id = ?')
    .get(indicatorId) as { area_code: AreaCode } | undefined;
  return row ? row.area_code : null;
}

export function upsertAssessment(input: {
  indicatorId: string;
  quarterCode: QuarterCode;
  status: IndicatorStatus;
  score: number;
  reformScore: number;
  evidenceNote: string;
  followUpNote: string;
  caller: SessionUser;
}): { id: number; updatedAt: string; validationStatus: ValidationStatus } {
  const now = new Date().toISOString();
  const normalizedScore = input.status === 'tidak_berlaku' ? 0 : round1(input.score);
  const normalizedReform = input.status === 'tidak_berlaku' ? 0 : round1(input.reformScore);

  const existing = db
    .prepare(
      'SELECT id, validation_status FROM assessments WHERE indicator_id = ? AND quarter_code = ?'
    )
    .get(input.indicatorId, input.quarterCode) as
    | { id: number; validation_status: ValidationStatus }
    | undefined;

  if (existing) {
    // If coordinator resubmits an indicator marked 'revisi', move it back to 'menunggu' validation
    const nextValidation: ValidationStatus =
      input.caller.role === 'koordinator' && existing.validation_status === 'revisi'
        ? 'menunggu'
        : existing.validation_status;

    db.prepare(
      `UPDATE assessments
       SET status = ?, score = ?, reform_score = ?, evidence_note = ?, follow_up_note = ?,
           validation_status = ?, updated_by = ?, updated_by_user_id = ?, updated_at = ?
       WHERE id = ?`
    ).run(
      input.status,
      normalizedScore,
      normalizedReform,
      input.evidenceNote.trim(),
      input.followUpNote.trim(),
      nextValidation,
      input.caller.fullName,
      input.caller.id,
      now,
      existing.id
    );
    return { id: existing.id, updatedAt: now, validationStatus: nextValidation };
  }

  const inserted = db
    .prepare(
      `INSERT INTO assessments (
        indicator_id, quarter_code, status, score, reform_score,
        evidence_note, follow_up_note, validation_status, validator_note,
        updated_by, updated_by_user_id, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'menunggu', '', ?, ?, ?)`
    )
    .run(
      input.indicatorId,
      input.quarterCode,
      input.status,
      normalizedScore,
      normalizedReform,
      input.evidenceNote.trim(),
      input.followUpNote.trim(),
      input.caller.fullName,
      input.caller.id,
      now
    );

  return { id: Number(inserted.lastInsertRowid), updatedAt: now, validationStatus: 'menunggu' };
}

export function validateAssessment(input: {
  assessmentId: number;
  validationStatus: ValidationStatus;
  validatorNote: string;
  caller: SessionUser;
}): boolean {
  const now = new Date().toISOString();
  const res = db
    .prepare(
      `UPDATE assessments
       SET validation_status = ?, validator_note = ?, validated_by = ?, validated_at = ?
       WHERE id = ?`
    )
    .run(
      input.validationStatus,
      input.validatorNote.trim(),
      input.caller.fullName,
      now,
      input.assessmentId
    );
  return res.changes > 0;
}

export function getQuartersWithProgress(caller: SessionUser): QuarterRecord[] {
  const qRows = db
    .prepare(
      `SELECT code, label, period, year, target_pct, deadline_date, status, manual_hasil_bersih, manual_hasil_layanan
       FROM quarters ORDER BY code ASC`
    )
    .all() as Array<{
    code: QuarterCode;
    label: string;
    period: string;
    year: number;
    target_pct: number;
    deadline_date: string;
    status: QuarterStatus;
    manual_hasil_bersih: number;
    manual_hasil_layanan: number;
  }>;

  return qRows.map((q) => {
    const metric = computeQuarterMetrics([q.code], caller);
    const filledAreas = metric.areas.filter((a) => a.filledCount > 0).length;
    const unfilledAreas = metric.areas
      .filter((a) => a.filledCount === 0)
      .map((a) => ({ code: a.code, roman: a.roman, name: a.name }));

    return {
      code: q.code,
      label: q.label,
      period: q.period,
      year: q.year,
      targetPct: q.target_pct,
      deadlineDate: q.deadline_date,
      status: q.status,
      manualHasilBersih: q.manual_hasil_bersih,
      manualHasilLayanan: q.manual_hasil_layanan,
      filledIndicators: metric.totals.filledIndicators,
      totalIndicators: metric.totals.totalIndicators,
      filledAreas,
      unfilledAreas,
      respondentCount: metric.totals.totalRespondents,
    };
  });
}

export function updateQuarter(
  code: QuarterCode,
  payload: { status?: QuarterStatus; deadlineDate?: string }
): boolean {
  const current = db.prepare('SELECT status, deadline_date FROM quarters WHERE code = ?').get(code) as
    | { status: QuarterStatus; deadline_date: string }
    | undefined;
  if (!current) return false;
  db.prepare('UPDATE quarters SET status = ?, deadline_date = ? WHERE code = ?').run(
    payload.status ?? current.status,
    payload.deadlineDate ?? current.deadline_date,
    code
  );
  return true;
}

export function getMilestones(): MilestoneRecord[] {
  const rows = db
    .prepare(
      `SELECT id, stage_order, title, description, quarter_code, schedule_date, pic, status, updated_at
       FROM milestones ORDER BY stage_order ASC`
    )
    .all() as Array<{
    id: number;
    stage_order: number;
    title: string;
    description: string;
    quarter_code: QuarterCode;
    schedule_date: string;
    pic: string;
    status: QuarterStatus;
    updated_at: string | null;
  }>;

  return rows.map((r) => ({
    id: r.id,
    stageOrder: r.stage_order,
    title: r.title,
    description: r.description,
    quarterCode: r.quarter_code,
    scheduleDate: r.schedule_date,
    pic: r.pic,
    status: r.status,
    updatedAt: r.updated_at,
  }));
}

export function updateMilestone(
  id: number,
  payload: { scheduleDate?: string; pic?: string; status?: QuarterStatus; quarterCode?: QuarterCode }
): MilestoneRecord | null {
  const current = db
    .prepare('SELECT schedule_date, pic, status, quarter_code FROM milestones WHERE id = ?')
    .get(id) as
    | { schedule_date: string; pic: string; status: QuarterStatus; quarter_code: QuarterCode }
    | undefined;
  if (!current) return null;
  const now = new Date().toISOString();
  db.prepare(
    `UPDATE milestones
     SET schedule_date = ?, pic = ?, status = ?, quarter_code = ?, updated_at = ?
     WHERE id = ?`
  ).run(
    payload.scheduleDate?.trim() || current.schedule_date,
    payload.pic?.trim() || current.pic,
    payload.status ?? current.status,
    payload.quarterCode ?? current.quarter_code,
    now,
    id
  );
  return getMilestones().find((m) => m.id === id) ?? null;
}

export function getReminders(): ReminderRecord[] {
  const rows = db
    .prepare(
      `SELECT id, quarter_code, target_area, remind_date, message_text, created_by, created_at
       FROM reminders ORDER BY id DESC LIMIT 50`
    )
    .all() as Array<{
    id: number;
    quarter_code: QuarterCode;
    target_area: string;
    remind_date: string;
    message_text: string;
    created_by: string;
    created_at: string;
  }>;
  return rows.map((r) => ({
    id: r.id,
    quarterCode: r.quarter_code,
    targetArea: r.target_area,
    remindDate: r.remind_date,
    messageText: r.message_text,
    createdBy: r.created_by,
    createdAt: r.created_at,
  }));
}

export function createReminder(input: {
  quarterCode: QuarterCode;
  targetArea: string;
  remindDate: string;
  messageText: string;
  createdBy: string;
}): ReminderRecord {
  const now = new Date().toISOString();
  const res = db
    .prepare(
      `INSERT INTO reminders (quarter_code, target_area, remind_date, message_text, created_by, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(
      input.quarterCode,
      input.targetArea.trim(),
      input.remindDate.trim(),
      input.messageText.trim(),
      input.createdBy,
      now
    );

  return {
    id: Number(res.lastInsertRowid),
    quarterCode: input.quarterCode,
    targetArea: input.targetArea.trim(),
    remindDate: input.remindDate.trim(),
    messageText: input.messageText.trim(),
    createdBy: input.createdBy,
    createdAt: now,
  };
}

export function deleteReminder(id: number): boolean {
  const res = db.prepare('DELETE FROM reminders WHERE id = ?').run(id);
  return res.changes > 0;
}

export function getQuarterlyReports(caller: SessionUser): QuarterlyReportRow[] {
  const quarters = getQuartersWithProgress(caller);
  return quarters.map((q) => {
    const metric = computeQuarterMetrics([q.code], caller);
    const ranked = [...metric.areas].sort((a, b) => b.pemenuhanPct - a.pemenuhanPct);
    const strongest = ranked.length > 0 && ranked[0].filledCount > 0 ? ranked[0] : null;
    const weakest = ranked.length > 0 ? ranked[ranked.length - 1] : null;
    const isComplete = metric.totals.filledIndicators === metric.totals.totalIndicators;

    return {
      quarterCode: q.code,
      label: q.label,
      period: q.period,
      deadlineDate: q.deadlineDate,
      quarterStatus: q.status,
      totalRespondents: metric.totals.totalRespondents,
      filledIndicators: metric.totals.filledIndicators,
      totalIndicators: metric.totals.totalIndicators,
      completenessPct:
        metric.totals.totalIndicators > 0
          ? round1((metric.totals.filledIndicators / metric.totals.totalIndicators) * 100)
          : 0,
      avgPemenuhanPct: metric.totals.avgPemenuhanPct,
      avgReformPct: metric.totals.avgReformPct,
      nilaiTotal: metric.totals.nilaiTotal,
      strongestArea: strongest
        ? {
            code: strongest.code,
            roman: strongest.roman,
            name: strongest.name,
            scorePct: strongest.pemenuhanPct,
          }
        : null,
      weakestArea: weakest
        ? {
            code: weakest.code,
            roman: weakest.roman,
            name: weakest.name,
            scorePct: weakest.pemenuhanPct,
          }
        : null,
      isComplete,
      statusLabel: isComplete ? 'Lengkap' : 'Belum Lengkap',
    };
  });
}

export function getQuarterlyReportDetail(
  quarterCode: QuarterCode,
  caller: SessionUser
): QuarterlyReportDetail {
  const quarter = getQuartersWithProgress(caller).find((q) => q.code === quarterCode);
  if (!quarter) {
    throw new Error('Triwulan tidak ditemukan');
  }
  const metric = computeQuarterMetrics([quarterCode], caller);
  const restrictedToArea: AreaCode | null =
    caller.role === 'koordinator' ? (caller.areaCode as AreaCode) : null;

  const query = restrictedToArea
    ? `SELECT a.code AS area_code, a.roman AS area_roman, a.name AS area_name,
              i.id AS indicator_id, i.number_in_area, i.title AS indicator_title,
              asmt.status, asmt.score, asmt.reform_score, asmt.evidence_note,
              asmt.follow_up_note, asmt.validation_status, asmt.validator_note,
              asmt.updated_by, asmt.updated_at
       FROM indicators i
       JOIN areas a ON a.code = i.area_code
       LEFT JOIN assessments asmt ON asmt.indicator_id = i.id AND asmt.quarter_code = ?
       WHERE i.area_code = ?
       ORDER BY a.sort_order ASC, i.number_in_area ASC`
    : `SELECT a.code AS area_code, a.roman AS area_roman, a.name AS area_name,
              i.id AS indicator_id, i.number_in_area, i.title AS indicator_title,
              asmt.status, asmt.score, asmt.reform_score, asmt.evidence_note,
              asmt.follow_up_note, asmt.validation_status, asmt.validator_note,
              asmt.updated_by, asmt.updated_at
       FROM indicators i
       JOIN areas a ON a.code = i.area_code
       LEFT JOIN assessments asmt ON asmt.indicator_id = i.id AND asmt.quarter_code = ?
       ORDER BY a.sort_order ASC, i.number_in_area ASC`;

  const noteRows = (
    restrictedToArea
      ? db.prepare(query).all(quarterCode, restrictedToArea)
      : db.prepare(query).all(quarterCode)
  ) as Array<{
    area_code: AreaCode;
    area_roman: string;
    area_name: string;
    indicator_id: string;
    number_in_area: number;
    indicator_title: string;
    status: IndicatorStatus | null;
    score: number | null;
    reform_score: number | null;
    evidence_note: string | null;
    follow_up_note: string | null;
    validation_status: ValidationStatus | null;
    validator_note: string | null;
    updated_by: string | null;
    updated_at: string | null;
  }>;

  return {
    quarter,
    totals: metric.totals,
    areas: metric.areas,
    restrictedToArea,
    notes: noteRows.map((r) => ({
      areaCode: r.area_code,
      areaRoman: r.area_roman,
      areaName: r.area_name,
      indicatorId: r.indicator_id,
      numberInArea: r.number_in_area,
      indicatorTitle: r.indicator_title,
      status: r.status,
      score: r.score ?? 0,
      reformScore: r.reform_score ?? 0,
      evidenceNote: r.evidence_note ?? '',
      followUpNote: r.follow_up_note ?? '',
      validationStatus: r.validation_status ?? 'menunggu',
      validatorNote: r.validator_note ?? '',
      updatedBy: r.updated_by,
      updatedAt: r.updated_at,
    })),
  };
}

export function getSettingsData(): SettingsPayload {
  const pinRows = db
    .prepare(
      `SELECT p.code, p.roman, p.label, p.is_default_pin, p.updated_at, p.updated_by,
              (SELECT COUNT(*) FROM users u WHERE u.area_code = p.code) AS recent_users
       FROM area_pins p
       ORDER BY CASE WHEN p.code = 'ADMIN' THEN 99 ELSE CAST(substr(p.code, 6) AS INTEGER) END ASC`
    )
    .all() as Array<{
    code: LoginTargetCode;
    roman: string;
    label: string;
    is_default_pin: number;
    updated_at: string | null;
    updated_by: string | null;
    recent_users: number;
  }>;

  const pins: PinAccountSummary[] = pinRows.map((r) => ({
    code: r.code,
    roman: r.roman,
    label: r.label,
    isDefaultPin: r.is_default_pin === 1,
    isEnvOverridden: Boolean(process.env[ENV_PIN_KEYS[r.code]]?.trim()),
    updatedAt: r.updated_at,
    updatedBy: r.updated_by,
    recentUsers: r.recent_users,
  }));

  const qRows = db
    .prepare(
      'SELECT code, label, manual_hasil_bersih, manual_hasil_layanan FROM quarters ORDER BY code ASC'
    )
    .all() as Array<{
    code: QuarterCode;
    label: string;
    manual_hasil_bersih: number;
    manual_hasil_layanan: number;
  }>;

  const userRows = db
    .prepare(
      `SELECT id, full_name, role, area_code, email, nip, auth_provider, last_login_at, created_at
       FROM users ORDER BY last_login_at DESC, id DESC LIMIT 100`
    )
    .all() as Array<{
    id: number;
    full_name: string;
    role: UserRole;
    area_code: LoginTargetCode;
    email: string | null;
    nip: string | null;
    auth_provider: 'pin' | 'email';
    last_login_at: string | null;
    created_at: string;
  }>;

  const users: UserDirectoryEntry[] = userRows.map((u) => ({
    id: u.id,
    fullName: u.full_name,
    role: u.role,
    areaCode: u.area_code,
    email: u.email,
    nip: u.nip,
    authProvider: u.auth_provider,
    lastLoginAt: u.last_login_at,
    createdAt: u.created_at,
  }));

  return {
    pins,
    areas: getAreas(),
    weightHasil: Number(getSetting('weight_hasil', String(DEFAULT_WEIGHT_HASIL))) || 10,
    hasilMode: getSetting('hasil_mode', 'auto') === 'manual' ? 'manual' : 'auto',
    quarters: qRows.map((q) => ({
      code: q.code,
      label: q.label,
      manualHasilBersih: q.manual_hasil_bersih,
      manualHasilLayanan: q.manual_hasil_layanan,
    })),
    users,
    formulaNote: FORMULA_NOTE,
  };
}

export function updateAreaPin(
  code: LoginTargetCode,
  newPin: string,
  updatedBy: string
): boolean {
  const { hash, salt } = hashPin(newPin);
  const now = new Date().toISOString();
  const res = db
    .prepare(
      `UPDATE area_pins
       SET pin_hash = ?, pin_salt = ?, is_default_pin = 0, updated_at = ?, updated_by = ?
       WHERE code = ?`
    )
    .run(hash, salt, now, updatedBy, code);
  return res.changes > 0;
}

export function updateWeights(payload: {
  areas: Array<{ code: AreaCode; weightPengungkit: number; weightReform: number }>;
  weightHasil: number;
  hasilMode: 'auto' | 'manual';
  quarters?: Array<{ code: QuarterCode; manualHasilBersih: number; manualHasilLayanan: number }>;
}): void {
  const now = new Date().toISOString();
  const tx = db.transaction(() => {
    const stmt = db.prepare(
      'UPDATE areas SET weight_pengungkit = ?, weight_reform = ? WHERE code = ?'
    );
    for (const a of payload.areas) {
      stmt.run(round2(a.weightPengungkit), round2(a.weightReform), a.code);
    }
    db.prepare(
      'INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at'
    ).run('weight_hasil', String(round2(payload.weightHasil)), now);
    db.prepare(
      'INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at'
    ).run('hasil_mode', payload.hasilMode, now);

    if (payload.quarters) {
      const qStmt = db.prepare(
        'UPDATE quarters SET manual_hasil_bersih = ?, manual_hasil_layanan = ? WHERE code = ?'
      );
      for (const q of payload.quarters) {
        qStmt.run(round1(q.manualHasilBersih), round1(q.manualHasilLayanan), q.code);
      }
    }
  });
  tx();
}

export function resetDefaultWeights(): void {
  const now = new Date().toISOString();
  const tx = db.transaction(() => {
    const stmt = db.prepare(
      'UPDATE areas SET weight_pengungkit = ?, weight_reform = ? WHERE code = ?'
    );
    for (const a of SEED_AREAS) {
      stmt.run(a.weightPengungkit, a.weightReform, a.code);
    }
    db.prepare(
      'INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at'
    ).run('weight_hasil', String(DEFAULT_WEIGHT_HASIL), now);
    db.prepare(
      'INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at'
    ).run('hasil_mode', 'auto', now);
  });
  tx();
}
