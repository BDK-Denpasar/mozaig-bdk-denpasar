import 'dotenv/config';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import {
  authenticateWithPin,
  createReminder,
  deleteReminder,
  getAreaAssessments,
  getDashboardData,
  getIndicatorAreaCode,
  getLoginOptions,
  getMilestones,
  getQuarterlyReportDetail,
  getQuarterlyReports,
  getQuartersWithProgress,
  getReminders,
  getSettingsData,
  purgeExpiredSessions,
  resetDefaultWeights,
  resolveSessionToken,
  revokeSessionToken,
  updateAreaPin,
  updateMilestone,
  updateQuarter,
  updateWbbmRequirement,
  updateWeights,
  upsertAssessment,
  validateAssessment,
} from './server/db.ts';
import type {
  AreaCode,
  LoginTargetCode,
  QuarterCode,
  QuarterFilter,
  SessionUser,
} from './src/types/mozaig.ts';

interface AuthedRequest extends Request {
  authUser?: SessionUser;
  authToken?: string;
}

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const AreaCodeSchema = z.enum([
  'AREA_1',
  'AREA_2',
  'AREA_3',
  'AREA_4',
  'AREA_5',
  'AREA_6',
]);
const LoginTargetSchema = z.enum([
  'AREA_1',
  'AREA_2',
  'AREA_3',
  'AREA_4',
  'AREA_5',
  'AREA_6',
  'ADMIN',
]);
const QuarterCodeSchema = z.enum(['TW1', 'TW2', 'TW3', 'TW4']);
const QuarterFilterSchema = z.enum(['ALL', 'TW1', 'TW2', 'TW3', 'TW4']);
const IndicatorStatusSchema = z.enum(['ya', 'proses', 'belum', 'tidak_berlaku']);
const ValidationStatusSchema = z.enum(['menunggu', 'tervalidasi', 'revisi']);
const QuarterStatusSchema = z.enum(['belum_mulai', 'berjalan', 'selesai']);
const WbbmStatusSchema = z.enum(['terpenuhi', 'proses', 'perhatian']);

// Lightweight per-key login rate limiter (15 attempts per 10 minutes per IP+target)
const loginAttempts = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 15;

function checkLoginRateLimit(key: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const entry = loginAttempts.get(key);
  if (!entry || entry.resetAt <= now) {
    loginAttempts.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return { allowed: true, retryAfterSec: 0 };
  }
  if (entry.count >= RATE_LIMIT_MAX) {
    return { allowed: false, retryAfterSec: Math.ceil((entry.resetAt - now) / 1000) };
  }
  entry.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

function clearLoginRateLimit(key: string): void {
  loginAttempts.delete(key);
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  return token.length > 0 ? token : null;
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Sesi login diperlukan. Silakan masuk terlebih dahulu.' });
    return;
  }
  const user = resolveSessionToken(token);
  if (!user) {
    res.status(401).json({ error: 'Sesi telah berakhir. Silakan masuk kembali.' });
    return;
  }
  req.authUser = user;
  req.authToken = token;
  next();
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction): void {
  if (!req.authUser || req.authUser.role !== 'ketua_tim') {
    res.status(403).json({ error: 'Akses khusus Ketua Tim ZI / Admin.' });
    return;
  }
  next();
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '512kb' }));

  // Basic security headers (avoid X-Frame-Options so iframe preview works cleanly)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Periodic cleanup of expired sessions & rate limit map
  setInterval(() => {
    purgeExpiredSessions();
    const now = Date.now();
    for (const [k, v] of loginAttempts.entries()) {
      if (v.resetAt <= now) loginAttempts.delete(k);
    }
  }, 15 * 60 * 1000).unref();

  // --- Public minimal endpoint for login button list ---
  app.get('/api/login-options', (_req, res) => {
    res.json({ options: getLoginOptions() });
  });

  // --- Auth endpoints ---
  const LoginBodySchema = z.object({
    areaCode: LoginTargetSchema,
    fullName: z.string().trim().min(2, 'Nama lengkap minimal 2 karakter').max(120),
    pin: z
      .string()
      .trim()
      .regex(/^\d{4,8}$/, 'PIN harus berupa 4–8 digit angka'),
  });

  app.post('/api/auth/login', (req, res) => {
    const parsed = LoginBodySchema.safeParse(req.body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message ?? 'Data login tidak valid.';
      res.status(400).json({ error: firstIssue });
      return;
    }

    const { areaCode, fullName, pin } = parsed.data;
    const clientIp = req.ip || 'unknown';
    const limitKey = `${clientIp}:${areaCode}`;
    const limit = checkLoginRateLimit(limitKey);
    if (!limit.allowed) {
      res.status(429).json({
        error: `Terlalu banyak percobaan PIN salah. Coba lagi dalam ${limit.retryAfterSec} detik.`,
      });
      return;
    }

    const result = authenticateWithPin(areaCode as LoginTargetCode, fullName, pin);
    if (!result.ok) {
      res.status(401).json({ error: result.error });
      return;
    }

    clearLoginRateLimit(limitKey);
    res.json({
      token: result.token,
      user: result.user,
    });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res) => {
    res.json({ user: req.authUser });
  });

  app.post('/api/auth/logout', requireAuth, (req: AuthedRequest, res) => {
    if (req.authToken) {
      revokeSessionToken(req.authToken);
    }
    res.json({ ok: true });
  });

  // --- Dashboard ---
  app.get('/api/dashboard', requireAuth, (req: AuthedRequest, res) => {
    const rawQ = typeof req.query.quarter === 'string' ? req.query.quarter : 'TW4';
    const parsedQ = QuarterFilterSchema.safeParse(rawQ);
    if (!parsedQ.success) {
      res.status(400).json({ error: 'Filter triwulan tidak valid.' });
      return;
    }
    const payload = getDashboardData(parsedQ.data as QuarterFilter, req.authUser!);
    res.json(payload);
  });

  // --- WBBM Prerequisite Checklist (Ketua Tim update) ---
  const WbbmUpdateSchema = z.object({
    status: WbbmStatusSchema,
    currentValue: z.string().trim().min(1).max(160),
    note: z.string().trim().max(500).default(''),
  });

  app.patch('/api/wbbm-requirements/:id', requireAuth, requireAdmin, (req, res) => {
    const id = String(req.params.id || '');
    if (!/^req-[a-z0-9-]+$/.test(id)) {
      res.status(400).json({ error: 'ID prasyarat tidak valid.' });
      return;
    }
    const parsed = WbbmUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Data prasyarat tidak valid.' });
      return;
    }
    const updated = updateWbbmRequirement(id, parsed.data);
    if (!updated) {
      res.status(404).json({ error: 'Prasyarat tidak ditemukan.' });
      return;
    }
    res.json({ requirement: updated });
  });

  // --- Area Self-Assessment (Strict RBAC: Coordinator can only access own area) ---
  app.get('/api/areas/:areaCode/assessments', requireAuth, (req: AuthedRequest, res) => {
    const parsedArea = AreaCodeSchema.safeParse(req.params.areaCode);
    if (!parsedArea.success) {
      res.status(400).json({ error: 'Kode area tidak valid.' });
      return;
    }
    const areaCode = parsedArea.data as AreaCode;

    if (req.authUser!.role === 'koordinator' && req.authUser!.areaCode !== areaCode) {
      res.status(403).json({
        error: 'Akses ditolak. Koordinator hanya dapat melihat dan mengisi areanya sendiri.',
      });
      return;
    }

    const rawQ = typeof req.query.quarter === 'string' ? req.query.quarter : 'TW4';
    const parsedQ = QuarterCodeSchema.safeParse(rawQ);
    if (!parsedQ.success) {
      res.status(400).json({ error: 'Triwulan tidak valid.' });
      return;
    }

    const data = getAreaAssessments(areaCode, parsedQ.data as QuarterCode, req.authUser!);
    res.json(data);
  });

  const UpsertAssessmentSchema = z.object({
    indicatorId: z.string().regex(/^A[1-6]-\d{2}$/, 'Kode indikator tidak valid'),
    quarterCode: QuarterCodeSchema,
    status: IndicatorStatusSchema,
    score: z.number().finite().min(0).max(100),
    reformScore: z.number().finite().min(0).max(100),
    evidenceNote: z.string().max(2000).default(''),
    followUpNote: z.string().max(2000).default(''),
  });

  app.put('/api/assessments', requireAuth, (req: AuthedRequest, res) => {
    const parsed = UpsertAssessmentSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message ?? 'Data penilaian tidak valid.',
      });
      return;
    }

    const ownerArea = getIndicatorAreaCode(parsed.data.indicatorId);
    if (!ownerArea) {
      res.status(404).json({ error: 'Indikator tidak ditemukan.' });
      return;
    }

    if (req.authUser!.role === 'koordinator' && req.authUser!.areaCode !== ownerArea) {
      res.status(403).json({
        error: 'Akses ditolak. Anda hanya dapat mengisi indikator pada area Anda sendiri.',
      });
      return;
    }

    const saved = upsertAssessment({
      ...parsed.data,
      quarterCode: parsed.data.quarterCode as QuarterCode,
      caller: req.authUser!,
    });

    const refreshed = getAreaAssessments(
      ownerArea,
      parsed.data.quarterCode as QuarterCode,
      req.authUser!
    );

    res.json({
      saved,
      summary: refreshed.summary,
      overallTotals: refreshed.overallTotals,
    });
  });

  const BatchUpsertSchema = z.object({
    items: z.array(UpsertAssessmentSchema).min(1).max(36),
  });

  app.put('/api/assessments/batch', requireAuth, (req: AuthedRequest, res) => {
    const parsed = BatchUpsertSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Format penyimpanan massal tidak valid.' });
      return;
    }

    let targetArea: AreaCode | null = null;
    let targetQuarter: QuarterCode | null = null;

    for (const item of parsed.data.items) {
      const ownerArea = getIndicatorAreaCode(item.indicatorId);
      if (!ownerArea) {
        res.status(404).json({ error: `Indikator ${item.indicatorId} tidak ditemukan.` });
        return;
      }
      if (req.authUser!.role === 'koordinator' && req.authUser!.areaCode !== ownerArea) {
        res.status(403).json({
          error: 'Akses ditolak. Anda hanya dapat menyimpan indikator pada area Anda sendiri.',
        });
        return;
      }
      targetArea = ownerArea;
      targetQuarter = item.quarterCode as QuarterCode;
    }

    for (const item of parsed.data.items) {
      upsertAssessment({
        ...item,
        quarterCode: item.quarterCode as QuarterCode,
        caller: req.authUser!,
      });
    }

    const refreshed =
      targetArea && targetQuarter
        ? getAreaAssessments(targetArea, targetQuarter, req.authUser!)
        : null;

    res.json({ ok: true, count: parsed.data.items.length, data: refreshed });
  });

  // --- Ketua Tim Validation ---
  const ValidateSchema = z.object({
    validationStatus: ValidationStatusSchema,
    validatorNote: z.string().max(1500).default(''),
  });

  app.patch('/api/assessments/:id/validate', requireAuth, requireAdmin, (req: AuthedRequest, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'ID penilaian tidak valid.' });
      return;
    }
    const parsed = ValidateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Data validasi tidak valid.' });
      return;
    }
    const ok = validateAssessment({
      assessmentId: id,
      validationStatus: parsed.data.validationStatus,
      validatorNote: parsed.data.validatorNote,
      caller: req.authUser!,
    });
    if (!ok) {
      res.status(404).json({ error: 'Penilaian belum tersimpan untuk divalidasi.' });
      return;
    }
    res.json({ ok: true });
  });

  // --- Quarters, Milestones & Reminders ---
  app.get('/api/schedule', requireAuth, (req: AuthedRequest, res) => {
    res.json({
      quarters: getQuartersWithProgress(req.authUser!),
      milestones: getMilestones(),
      reminders: getReminders(),
    });
  });

  const UpdateQuarterSchema = z.object({
    status: QuarterStatusSchema.optional(),
    deadlineDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .optional(),
  });

  app.patch('/api/quarters/:code', requireAuth, requireAdmin, (req: AuthedRequest, res) => {
    const parsedCode = QuarterCodeSchema.safeParse(req.params.code);
    if (!parsedCode.success) {
      res.status(400).json({ error: 'Kode triwulan tidak valid.' });
      return;
    }
    const parsedBody = UpdateQuarterSchema.safeParse(req.body);
    if (!parsedBody.success) {
      res.status(400).json({ error: 'Data jadwal tidak valid.' });
      return;
    }
    updateQuarter(parsedCode.data as QuarterCode, parsedBody.data);
    res.json({ quarters: getQuartersWithProgress(req.authUser!) });
  });

  const UpdateMilestoneSchema = z.object({
    scheduleDate: z.string().trim().min(2).max(60).optional(),
    pic: z.string().trim().min(2).max(120).optional(),
    status: QuarterStatusSchema.optional(),
    quarterCode: QuarterCodeSchema.optional(),
  });

  app.patch('/api/milestones/:id', requireAuth, requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'ID tahapan tidak valid.' });
      return;
    }
    const parsed = UpdateMilestoneSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Data tahapan tidak valid.' });
      return;
    }
    const updated = updateMilestone(id, parsed.data);
    if (!updated) {
      res.status(404).json({ error: 'Tahapan tidak ditemukan.' });
      return;
    }
    res.json({ milestone: updated });
  });

  const CreateReminderSchema = z.object({
    quarterCode: QuarterCodeSchema,
    targetArea: z.string().trim().min(2).max(140),
    remindDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Format tanggal tidak valid'),
    messageText: z.string().trim().min(10, 'Teks pengingat terlalu pendek').max(2500),
  });

  app.post('/api/reminders', requireAuth, (req: AuthedRequest, res) => {
    const parsed = CreateReminderSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message ?? 'Data pengingat tidak valid.',
      });
      return;
    }
    const created = createReminder({
      quarterCode: parsed.data.quarterCode as QuarterCode,
      targetArea: parsed.data.targetArea,
      remindDate: parsed.data.remindDate,
      messageText: parsed.data.messageText,
      createdBy: req.authUser!.fullName,
    });
    res.status(201).json({ reminder: created });
  });

  app.delete('/api/reminders/:id', requireAuth, requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'ID pengingat tidak valid.' });
      return;
    }
    const ok = deleteReminder(id);
    if (!ok) {
      res.status(404).json({ error: 'Pengingat tidak ditemukan.' });
      return;
    }
    res.json({ ok: true });
  });

  // --- Quarterly Reports ---
  app.get('/api/reports/quarterly', requireAuth, (req: AuthedRequest, res) => {
    res.json({ reports: getQuarterlyReports(req.authUser!) });
  });

  app.get('/api/reports/quarterly/:quarterCode', requireAuth, (req: AuthedRequest, res) => {
    const parsedQ = QuarterCodeSchema.safeParse(req.params.quarterCode);
    if (!parsedQ.success) {
      res.status(400).json({ error: 'Kode triwulan tidak valid.' });
      return;
    }
    const detail = getQuarterlyReportDetail(parsedQ.data as QuarterCode, req.authUser!);
    res.json(detail);
  });

  // --- Settings (Admin-only mutations; read-only weights summary for coordinators) ---
  app.get('/api/settings', requireAuth, requireAdmin, (_req, res) => {
    res.json(getSettingsData());
  });

  app.get('/api/weights-info', requireAuth, (_req, res) => {
    const full = getSettingsData();
    res.json({
      areas: full.areas,
      weightHasil: full.weightHasil,
      hasilMode: full.hasilMode,
      formulaNote: full.formulaNote,
    });
  });

  const UpdatePinSchema = z.object({
    code: LoginTargetSchema,
    newPin: z
      .string()
      .trim()
      .regex(/^\d{4,8}$/, 'PIN baru harus 4–8 digit angka'),
  });

  app.put('/api/settings/pins', requireAuth, requireAdmin, (req: AuthedRequest, res) => {
    const parsed = UpdatePinSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message ?? 'PIN baru tidak valid.',
      });
      return;
    }
    const ok = updateAreaPin(
      parsed.data.code as LoginTargetCode,
      parsed.data.newPin,
      req.authUser!.fullName
    );
    if (!ok) {
      res.status(404).json({ error: 'Akun area tidak ditemukan.' });
      return;
    }
    res.json({ ok: true, pins: getSettingsData().pins });
  });

  const UpdateWeightsSchema = z.object({
    areas: z
      .array(
        z.object({
          code: AreaCodeSchema,
          weightPengungkit: z.number().finite().min(0).max(60),
          weightReform: z.number().finite().min(0).max(30),
        })
      )
      .length(6),
    weightHasil: z.number().finite().min(0).max(30),
    hasilMode: z.enum(['auto', 'manual']),
    quarters: z
      .array(
        z.object({
          code: QuarterCodeSchema,
          manualHasilBersih: z.number().finite().min(0).max(100),
          manualHasilLayanan: z.number().finite().min(0).max(100),
        })
      )
      .optional(),
  });

  app.put('/api/settings/weights', requireAuth, requireAdmin, (req, res) => {
    const parsed = UpdateWeightsSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Format bobot LKE tidak valid.' });
      return;
    }

    const sumP = parsed.data.areas.reduce((s, a) => s + a.weightPengungkit, 0);
    const sumR = parsed.data.areas.reduce((s, a) => s + a.weightReform, 0);
    const total = sumP + sumR + parsed.data.weightHasil;
    if (Math.abs(total - 100) > 0.05) {
      res.status(400).json({
        error: `Total bobot Pengungkit (${sumP.toFixed(1)}) + Reform (${sumR.toFixed(1)}) + Hasil (${parsed.data.weightHasil.toFixed(1)}) harus tepat 100 (saat ini ${total.toFixed(1)}).`,
      });
      return;
    }

    updateWeights({
      areas: parsed.data.areas.map((a) => ({
        code: a.code as AreaCode,
        weightPengungkit: a.weightPengungkit,
        weightReform: a.weightReform,
      })),
      weightHasil: parsed.data.weightHasil,
      hasilMode: parsed.data.hasilMode,
      quarters: parsed.data.quarters?.map((q) => ({
        code: q.code as QuarterCode,
        manualHasilBersih: q.manualHasilBersih,
        manualHasilLayanan: q.manualHasilLayanan,
      })),
    });

    res.json({ ok: true, settings: getSettingsData() });
  });

  app.post('/api/settings/weights/reset', requireAuth, requireAdmin, (_req, res) => {
    resetDefaultWeights();
    res.json({ ok: true, settings: getSettingsData() });
  });

  // Unknown API route returns JSON 404
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Endpoint API tidak ditemukan.' });
  });

  // --- Frontend serving (Vite middleware in dev, dist/ in production) ---
  const distDir = path.resolve(process.cwd(), 'dist');
  if (IS_PROD && fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get(/.*/, (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  // Centralized safe error handler
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error('[MOZAIG Server Error]', err);
    res.status(500).json({ error: 'Terjadi kesalahan internal pada server.' });
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SISTEM MOZAIG BDK Denpasar berjalan di http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Gagal memulai server MOZAIG:', err);
  process.exit(1);
});
