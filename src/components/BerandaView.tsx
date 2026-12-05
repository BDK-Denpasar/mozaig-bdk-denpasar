import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BarChart2,
  BarChart3,
  CalendarClock,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  HeartHandshake,
  Lock,
  RefreshCw,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { ApiError, mozaigApi } from '../lib/api';
import { formatNumberId, formatPct } from '../lib/format';
import type {
  AreaCode,
  DashboardPayload,
  QuarterCode,
  SessionUser,
} from '../types/mozaig';
import {
  BRAND_ASSETS,
  BaliGoldFrieze,
  BaliHeaderOverlay,
  BdkBisaLogo,
  KemenagLogo,
} from './BaliOrnament';
import { OfficeLocationCard } from './OfficeLocationCard';

const AREA_COORDINATOR_NAMES: Record<AreaCode, string> = {
  AREA_1: 'I Made Suardika, M.Pd.',
  AREA_2: 'Ni Luh Putu Ratna Dewi, S.Kom.',
  AREA_3: 'I Wayan Gede Mahendra, S.Sos.',
  AREA_4: 'Ni Ketut Sri Wahyuni, S.E., M.Si.',
  AREA_5: 'Drs. I Nyoman Budiarta',
  AREA_6: 'Ida Ayu Komang Kartika, M.A.',
};

function getAreaIcon(code: AreaCode) {
  switch (code) {
    case 'AREA_1':
      return RefreshCw;
    case 'AREA_2':
      return FileSpreadsheet;
    case 'AREA_3':
      return Users;
    case 'AREA_4':
      return BarChart2;
    case 'AREA_5':
      return ShieldCheck;
    default:
      return HeartHandshake;
  }
}

interface BerandaViewProps {
  user: SessionUser;
  activeQuarter: QuarterCode;
  onOpenAreaAssessment: (areaCode: AreaCode, quarter?: QuarterCode) => void;
  onOpenDashboard: () => void;
  onOpenKalender: () => void;
  onUnauthorized: () => void;
}

export function BerandaView({
  user,
  activeQuarter,
  onOpenAreaAssessment,
  onOpenDashboard,
  onOpenKalender,
  onUnauthorized,
}: BerandaViewProps) {
  const isAdmin = user.role === 'ketua_tim';
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadSummary = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await mozaigApi.getDashboard(activeQuarter);
      setData(res);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onUnauthorized();
        return;
      }
      setErrorMsg(err instanceof Error ? err.message : 'Gagal memuat ringkasan beranda.');
    } finally {
      setLoading(false);
    }
  }, [activeQuarter, onUnauthorized]);

  useEffect(() => {
    void loadSummary();
  }, [loadSummary]);

  const quarterLabel = activeQuarter.replace('TW', 'TW ');

  return (
    <div className="space-y-7">
      {/* Hero White Card: Selamat Datang di MOZAIG */}
      <section className="bg-white border border-[#D8E1DB] border-t-4 border-t-[#C9A227] rounded-2xl overflow-hidden">
        <div className="p-6 sm:p-8 lg:p-10 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            {/* Left: Official Kemenag RI Logo Lockup + Welcome Copy + Actions */}
            <div className="lg:col-span-7 space-y-5">
              <div className="flex items-center gap-4">
                <KemenagLogo className="w-16 h-16 sm:w-[74px] sm:h-[74px]" />
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold tracking-[0.12em] text-[#85660C]">
                    KEMENTERIAN AGAMA REPUBLIK INDONESIA
                  </p>
                  <p className="text-sm sm:text-base font-bold font-display text-[#0A5A2E] leading-snug">
                    BALAI DIKLAT KEAGAMAAN DENPASAR
                  </p>
                  <p className="text-[11px] text-[#5A5A5A] mt-0.5">
                    Ikhlas Beramal · Zona Integritas 2026
                  </p>
                </div>
              </div>

              <div>
                <h1 className="text-2xl sm:text-3xl lg:text-[34px] font-bold text-[#1A1A1A] tracking-tight leading-tight text-balance">
                  Selamat Datang di MOZAIG
                </h1>
                <p className="mt-2.5 text-sm sm:text-[15px] text-[#5A5A5A] leading-relaxed max-w-xl">
                  Sistem Monitoring dan Evaluasi Zona Integritas berbasis Self-Assessment resmi Tim
                  ZI BDK Denpasar. Pantau kelengkapan 36 indikator WBBM, validasi catatan bukti,
                  dan jaga konsistensi capaian tiap triwulan.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    onOpenAreaAssessment(
                      isAdmin ? 'AREA_1' : (user.areaCode as AreaCode),
                      activeQuarter
                    )
                  }
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#0E7A3E] hover:bg-[#0A5A2E] text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>
                    {isAdmin ? 'Buka Self-Assessment' : `Isi Area ${user.areaRoman} Saya`}
                  </span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onOpenDashboard}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-white border border-[#0E7A3E] text-[#0E7A3E] hover:bg-[#F1F8F4] text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                >
                  <BarChart3 className="w-4 h-4" aria-hidden="true" />
                  <span>Lihat Dashboard</span>
                </button>
              </div>
            </div>

            {/* Right: Official Building Photo of Kampus II BDK Denpasar */}
            <figure className="lg:col-span-5">
              <div className="relative aspect-[4/3] rounded-xl overflow-hidden border border-[#C9A227]/60 bg-[#0A5A2E]">
                <img
                  src={BRAND_ASSETS.gedungBdk}
                  alt="Gedung Kampus II Balai Diklat Keagamaan Denpasar dengan Bendera Merah Putih"
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#06381C]/90 via-[#06381C]/45 to-transparent px-4 pt-8 pb-3 flex items-end justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-semibold tracking-wider text-[#F4E3A1]">
                      KAMPUS II · BADUNG, BALI
                    </p>
                    <p className="text-xs sm:text-[13px] font-bold text-white leading-tight">
                      Balai Diklat Keagamaan Denpasar
                    </p>
                  </div>
                  <KemenagLogo className="w-8 h-8 shrink-0" />
                </div>
              </div>
            </figure>
          </div>

          {/* Green-Gold TPI 2026 Celebration Banner (strictly green-gold, NOT blue) */}
          <div className="relative rounded-xl bg-gradient-to-r from-[#0A5A2E] via-[#0E7A3E] to-[#0A5A2E] text-white border border-[#D4AF37] px-5 py-4 sm:px-6 sm:py-5 overflow-hidden">
            <div className="absolute inset-0 opacity-[0.09] pointer-events-none">
              <BaliHeaderOverlay />
            </div>
            <div className="relative z-10 flex flex-col sm:flex-row sm:items-center gap-3.5">
              <div className="w-11 h-11 rounded-full bg-[#D4AF37]/20 border border-[#F4E3A1] flex items-center justify-center shrink-0">
                <Award className="w-6 h-6 text-[#F4E3A1]" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold tracking-wider text-[#F4E3A1]">
                  CAPAIAN RESMI ZONA INTEGRITAS 2026
                </p>
                <p className="mt-0.5 text-sm sm:text-base font-bold text-white leading-snug">
                  BDK Denpasar Lolos Penilaian Tim Penilai Internal (TPI) Zona Integritas 2026 -
                  Mari Pertahankan Menuju WBBM
                </p>
              </div>
            </div>
          </div>

          {/* Live Numeric Snapshot Row */}
          {data && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-2 border-t border-[#E5ECE7] tabular-nums">
              <div>
                <p className="text-xs text-[#5A5A5A]">Total Nilai LKE ({quarterLabel})</p>
                <p className="mt-1 text-2xl sm:text-3xl font-mono font-bold text-[#0A5A2E]">
                  {formatNumberId(data.totals.nilaiTotal)}
                  <span className="text-xs font-normal text-[#5A5A5A]"> / 100</span>
                </p>
              </div>
              <div>
                <p className="text-xs text-[#5A5A5A]">Indikator Terisi</p>
                <p className="mt-1 text-2xl sm:text-3xl font-mono font-bold text-[#0A5A2E]">
                  {data.totals.filledIndicators}
                  <span className="text-xs font-normal text-[#5A5A5A]">
                    {' '}
                    / {data.totals.totalSlots}
                  </span>
                </p>
              </div>
              <div>
                <p className="text-xs text-[#5A5A5A]">% Pemenuhan</p>
                <p className="mt-1 text-2xl sm:text-3xl font-mono font-bold text-[#1E9E4A]">
                  {formatPct(data.totals.avgPemenuhanPct)}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#5A5A5A]">% Reform</p>
                <p className="mt-1 text-2xl sm:text-3xl font-mono font-bold text-[#85660C]">
                  {formatPct(data.totals.avgReformPct)}
                </p>
              </div>
            </div>
          )}

          {/* BDK Denpasar BISA Core Culture Identity */}
          <div className="pt-4 border-t border-[#E5ECE7] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3.5 min-w-0">
              <BdkBisaLogo className="w-12 h-12 sm:w-14 sm:h-14" />
              <div className="min-w-0">
                <p className="text-[11px] font-semibold tracking-wider text-[#85660C]">
                  BUDAYA KERJA BDK DENPASAR
                </p>
                <p className="text-sm sm:text-base font-bold font-display text-[#0A5A2E] leading-tight">
                  BDK Denpasar BISA
                </p>
                <p className="text-xs text-[#5A5A5A] mt-0.5 leading-snug">
                  <strong className="text-[#1A1A1A]">B</strong>erbudaya ·{' '}
                  <strong className="text-[#1A1A1A]">I</strong>novatif ·{' '}
                  <strong className="text-[#1A1A1A]">S</strong>inergi ·{' '}
                  <strong className="text-[#1A1A1A]">A</strong>kuntabel
                </p>
              </div>
            </div>
            <span className="text-[11px] font-medium text-[#5A5A5A] sm:text-right">
              Semangat Zona Integritas Menuju WBK / WBBM
            </span>
          </div>
        </div>
        <BaliGoldFrieze className="w-full h-1.5 block" />
      </section>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl bg-red-50 border border-[#D32F2F]/40 px-5 py-3.5 text-sm text-[#D32F2F] flex items-center gap-2"
        >
          <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Unfilled Area 0% Alert if present */}
      {data && data.unfilledAreasWarning.length > 0 && (
        <div
          role="alert"
          className="rounded-xl bg-[#FDF2F2] border border-[#D32F2F]/50 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[#D32F2F] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="text-xs sm:text-sm text-[#7F1D1D]">
              <p className="font-bold text-[#D32F2F]">
                Perhatian {quarterLabel}: {data.unfilledAreasWarning.length} Area Belum Mengisi (0%)
              </p>
              <p className="mt-0.5">
                {data.unfilledAreasWarning
                  .map((a) => `Area ${a.roman} (${a.name})`)
                  .join(' · ')}{' '}
                — segera lengkapi Self-Assessment sebelum batas waktu.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenKalender}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#D32F2F] hover:bg-red-800 text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <CalendarClock className="w-3.5 h-3.5" aria-hidden="true" />
            Kalender &amp; Reminder
          </button>
        </div>
      )}

      {/* 6 Kartu Area Putih — Ikon Besar, Garis Atas Emas, Nama Area + Koordinator, Status, Tombol Hijau */}
      <section aria-label="Daftar 6 Area Perubahan">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-4">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[#1A1A1A]">
              6 Area Perubahan Zona Integritas ({quarterLabel})
            </h2>
            <p className="text-xs sm:text-sm text-[#5A5A5A] mt-0.5">
              {isAdmin
                ? 'Pilih salah satu kartu area untuk mengisi atau memvalidasi indikator WBBM.'
                : `Anda dapat membuka dan mengisi formulir khusus Area ${user.areaRoman}.`}
            </p>
          </div>
          <span className="text-xs text-[#5A5A5A] tabular-nums">
            Total 36 indikator resmi KemenPANRB
          </span>
        </div>

        {loading && !data ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="h-60 bg-white border border-[#D8E1DB] border-t-2 border-t-[#C9A227] rounded-xl animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 tabular-nums">
            {data?.areas.map((a) => {
              const Icon = getAreaIcon(a.code);
              const isComplete = a.completenessStatus === 'sudah_lengkap';
              const isZero = a.completenessStatus === 'belum_ada';
              const coordinatorLabel =
                !isAdmin && user.areaCode === a.code
                  ? user.fullName
                  : AREA_COORDINATOR_NAMES[a.code];

              return (
                <article
                  key={a.code}
                  className={`bg-white rounded-xl border border-t-[3px] border-t-[#C9A227] p-6 flex flex-col justify-between transition-colors ${
                    isZero
                      ? 'border-[#D32F2F]/45'
                      : !isAdmin && user.areaCode === a.code
                        ? 'border-[#0E7A3E]'
                        : 'border-[#D8E1DB]'
                  }`}
                >
                  <div>
                    {/* Top Row: Large Icon + Status Readout */}
                    <div className="flex items-start justify-between gap-3">
                      <div
                        className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border ${
                          isZero
                            ? 'bg-[#FDF2F2] border-[#D32F2F]/30 text-[#D32F2F]'
                            : 'bg-[#F1F8F4] border-[#C9A227]/45 text-[#0E7A3E]'
                        }`}
                      >
                        <Icon className="w-6 h-6" aria-hidden="true" />
                      </div>

                      <div className="text-right">
                        {isComplete ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E9E4A]">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            Sudah Lengkap
                          </span>
                        ) : isZero ? (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#D32F2F]">
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            Belum Mengisi
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#A67800]">
                            <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            Belum Lengkap
                          </span>
                        )}
                        <p className="text-[11px] font-mono text-[#5A5A5A] mt-0.5">
                          {a.filledCount}/{a.totalIndicators} indikator
                        </p>
                      </div>
                    </div>

                    {/* Area Title & Coordinator */}
                    <div className="mt-4">
                      <p className="text-xs font-mono font-semibold text-[#85660C]">
                        Area {a.roman} · Bobot {formatNumberId(a.maxTotalArea, 1)}
                      </p>
                      <h3 className="mt-1 text-base font-bold text-[#1A1A1A] leading-snug">
                        {a.name}
                      </h3>
                      <p className="mt-1 text-xs text-[#5A5A5A]">
                        Koordinator:{' '}
                        <span className="font-medium text-[#1A1A1A]">{coordinatorLabel}</span>
                      </p>
                    </div>

                    {/* Progress & Scores */}
                    <div className="mt-4 space-y-2">
                      <div className="h-2 w-full bg-[#EDF2EE] rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            isComplete
                              ? 'bg-[#1E9E4A]'
                              : isZero
                                ? 'bg-[#D32F2F]'
                                : 'bg-[#E8A800]'
                          }`}
                          style={{ width: `${Math.max(isZero ? 0 : 4, a.completenessPct)}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-xs text-[#5A5A5A]">
                        <span>
                          Pemenuhan{' '}
                          <strong
                            className={`font-mono ${
                              isZero ? 'text-[#D32F2F]' : 'text-[#0A5A2E]'
                            }`}
                          >
                            {formatPct(a.pemenuhanPct)}
                          </strong>
                        </span>
                        <span>
                          Reform{' '}
                          <strong
                            className={`font-mono ${
                              isZero ? 'text-[#D32F2F]' : 'text-[#85660C]'
                            }`}
                          >
                            {formatPct(a.reformPct)}
                          </strong>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Action Button */}
                  <div className="mt-5 pt-4 border-t border-[#E5ECE7]">
                    {a.canViewDetail ? (
                      <button
                        type="button"
                        onClick={() => onOpenAreaAssessment(a.code, activeQuarter)}
                        className="w-full py-2.5 px-4 rounded-lg bg-[#0E7A3E] hover:bg-[#0A5A2E] text-white text-xs sm:text-[13px] font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                      >
                        <span>
                          {isAdmin ? 'Isi / Validasi Self-Assessment' : 'Isi Self-Assessment'}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    ) : (
                      <div className="w-full py-2.5 px-4 rounded-lg bg-[#F3F6F4] border border-[#D8E1DB] text-[#5A5A5A] text-xs font-medium flex items-center justify-center gap-1.5">
                        <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Khusus Koordinator Area {a.roman}</span>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Official Address & Interactive Location Map */}
      <OfficeLocationCard />
    </div>
  );
}
