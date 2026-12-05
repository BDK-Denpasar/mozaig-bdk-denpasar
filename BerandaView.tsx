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
    <div className="space-y-5">
      {/* Hero Executive Card: Selamat Datang di MOZAIG */}
      <section className="mozaig-surface border border-[#CFE0D6] border-t-4 border-t-[#D4AF37] rounded-2xl overflow-hidden">
        <div className="p-5 sm:p-6 lg:p-7 space-y-5 bg-gradient-to-br from-[#F4FAF6] via-white to-[#FCF9EF]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-center">
            {/* Left: Official Kemenag RI Logo Lockup + Welcome Copy + Actions */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  <KemenagLogo className="w-15 h-15 sm:w-[68px] sm:h-[68px]" />
                  <div className="min-w-0">
                    <p className="text-[10.5px] font-bold tracking-[0.12em] text-[#85660C] uppercase">
                      Kementerian Agama Republik Indonesia
                    </p>
                    <p className="text-sm sm:text-base font-extrabold font-display text-[#0A5A2E] leading-snug">
                      BALAI DIKLAT KEAGAMAAN DENPASAR
                    </p>
                    <p className="text-[11px] text-[#5A5A5A] mt-0.5">
                      Ikhlas Beramal · Zona Integritas 2026
                    </p>
                  </div>
                </div>

                {/* BDK Denpasar BISA Identity Pill */}
                <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-white border border-[#D4E2D9] shadow-xs shrink-0">
                  <BdkBisaLogo className="w-10 h-10" />
                  <div className="min-w-0">
                    <p className="text-[11px] font-extrabold text-[#0A5A2E] leading-tight">
                      BDK Denpasar BISA
                    </p>
                    <p className="text-[10px] text-[#4E5E55] leading-snug">
                      <strong className="text-[#1A1A1A]">B</strong>erbudaya ·{' '}
                      <strong className="text-[#1A1A1A]">I</strong>novatif ·{' '}
                      <strong className="text-[#1A1A1A]">S</strong>inergi ·{' '}
                      <strong className="text-[#1A1A1A]">A</strong>kuntabel
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <h1 className="text-2xl sm:text-3xl lg:text-[34px] font-extrabold text-[#0A3A24] tracking-tight leading-tight text-balance">
                  Selamat Datang di MOZAIG
                </h1>
                <p className="mt-2 text-sm text-[#4E5E55] leading-relaxed max-w-2xl">
                  Sistem Monitoring dan Evaluasi Zona Integritas berbasis Self-Assessment resmi Tim
                  ZI BDK Denpasar. Pantau kelengkapan 36 indikator WBBM, validasi catatan bukti,
                  dan jaga konsistensi capaian tiap triwulan.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    onOpenAreaAssessment(
                      isAdmin ? 'AREA_1' : (user.areaCode as AreaCode),
                      activeQuarter
                    )
                  }
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#0E7A3E] to-[#0A5A2E] hover:from-[#0A5A2E] hover:to-emerald-950 text-white text-sm font-semibold shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-150 whitespace-nowrap cursor-pointer"
                >
                  <span>
                    {isAdmin ? 'Buka Self-Assessment' : `Isi Area ${user.areaRoman} Saya`}
                  </span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onOpenDashboard}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#0E7A3E] text-[#0A5A2E] hover:bg-[#ECF5EF] text-sm font-semibold shadow-xs transition-colors whitespace-nowrap cursor-pointer"
                >
                  <BarChart3 className="w-4 h-4" aria-hidden="true" />
                  <span>Lihat Dashboard</span>
                </button>
              </div>
            </div>

            {/* Right: Official Building Photo of Kampus II BDK Denpasar */}
            <figure className="lg:col-span-5 group">
              <div className="relative aspect-[16/10] sm:aspect-[16/10] rounded-2xl overflow-hidden border border-[#C9A227]/70 bg-emerald-950 shadow-md">
                <img
                  src={BRAND_ASSETS.gedungBdk}
                  alt="Gedung Kampus II Balai Diklat Keagamaan Denpasar dengan Bendera Merah Putih"
                  className="w-full h-full object-cover object-[center_42%] group-hover:scale-[1.03] transition-transform duration-500"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-emerald-950/92 via-emerald-950/45 to-transparent px-4 pt-9 pb-3 flex items-end justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-bold tracking-[0.14em] text-[#F4E3A1] uppercase">
                      Kampus II · Badung, Bali
                    </p>
                    <p className="text-xs sm:text-sm font-extrabold font-display text-white leading-tight">
                      Balai Diklat Keagamaan Denpasar
                    </p>
                  </div>
                  <KemenagLogo className="w-8 h-8 shrink-0" />
                </div>
              </div>
            </figure>
          </div>

          {/* Green-Gold TPI 2026 Celebration Banner */}
          <div className="relative rounded-xl bg-gradient-to-r from-emerald-900 via-[#0E7A3E] to-teal-800 text-white border border-[#D4AF37] px-4 py-3 sm:px-5 sm:py-3.5 shadow-sm overflow-hidden">
            <div className="absolute inset-0 opacity-[0.09] pointer-events-none">
              <BaliHeaderOverlay />
            </div>
            <div className="relative z-10 flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#D4AF37]/20 border border-[#F4E3A1] flex items-center justify-center shrink-0">
                <Award className="w-5 h-5 text-[#F4E3A1]" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold tracking-[0.14em] text-[#F4E3A1] uppercase">
                  Capaian Resmi Zona Integritas 2026
                </p>
                <p className="mt-0.5 text-xs sm:text-[15px] font-bold text-white leading-snug">
                  BDK Denpasar Lolos Penilaian Tim Penilai Internal (TPI) Zona Integritas 2026 -
                  Mari Pertahankan Menuju WBBM
                </p>
              </div>
            </div>
          </div>

          {/* Compact Elevated Live Numeric KPI Tiles */}
          {data && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-3.5 tabular-nums">
              <div className="rounded-xl bg-gradient-to-br from-[#EEF7F1] to-white border border-[#CDE0D4] border-l-4 border-l-[#0A5A2E] px-4 py-3 shadow-xs hover:shadow-sm transition-shadow">
                <p className="text-[11px] font-semibold text-[#4E5E55]">
                  Total Nilai LKE ({quarterLabel})
                </p>
                <p className="mt-1 text-2xl sm:text-[26px] font-mono font-extrabold text-[#0A5A2E] leading-none">
                  {formatNumberId(data.totals.nilaiTotal)}
                  <span className="text-xs font-medium text-[#5A5A5A]"> / 100</span>
                </p>
              </div>
              <div className="rounded-xl bg-gradient-to-br from-[#F0F7F5] to-white border border-[#CDE0DC] border-l-4 border-l-teal-700 px-4 py-3 shadow-xs hover:shadow-sm transition-shadow">
                <p className="text-[11px] font-semibold text-[#4E5E55]">Indikator Terisi</p>
                <p className="mt-1 text-2xl sm:text-[26px] font-mono font-extrabold text-teal-800 leading-none">
                  {data.totals.filledIndicators}
                  <span className="text-xs font-medium text-[#5A5A5A]">
                    {' '}
                    / {data.totals.totalSlots}
                  </span>
                </p>
              </div>
              <div className="rounded-xl bg-gradient-to-br from-[#ECF9F0] to-white border border-[#C6E6CF] border-l-4 border-l-[#1E9E4A] px-4 py-3 shadow-xs hover:shadow-sm transition-shadow">
                <p className="text-[11px] font-semibold text-[#4E5E55]">% Pemenuhan</p>
                <p className="mt-1 text-2xl sm:text-[26px] font-mono font-extrabold text-[#1E9E4A] leading-none">
                  {formatPct(data.totals.avgPemenuhanPct)}
                </p>
              </div>
              <div className="rounded-xl bg-gradient-to-br from-[#FCF8EA] to-white border border-[#E9D9A4] border-l-4 border-l-[#C9A227] px-4 py-3 shadow-xs hover:shadow-sm transition-shadow">
                <p className="text-[11px] font-semibold text-[#4E5E55]">% Reform</p>
                <p className="mt-1 text-2xl sm:text-[26px] font-mono font-extrabold text-[#85660C] leading-none">
                  {formatPct(data.totals.avgReformPct)}
                </p>
              </div>
            </div>
          )}
        </div>
        <BaliGoldFrieze className="w-full h-1.5 block" />
      </section>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl bg-red-50 border border-[#D32F2F]/40 px-4 py-3 text-sm text-[#D32F2F] flex items-center gap-2 shadow-xs"
        >
          <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Unfilled Area 0% Alert if present */}
      {data && data.unfilledAreasWarning.length > 0 && (
        <div
          role="alert"
          className="rounded-2xl bg-gradient-to-r from-[#FDF2F2] to-[#FFF8F8] border border-[#D32F2F]/45 px-4 py-3.5 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[#D32F2F] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="text-xs sm:text-sm text-[#7F1D1D]">
              <p className="font-bold text-[#D32F2F]">
                Perhatian {quarterLabel}: {data.unfilledAreasWarning.length} Area Belum Mengisi (0%)
              </p>
              <p className="mt-0.5 leading-snug">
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
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#D32F2F] hover:bg-red-800 text-white text-xs font-semibold shadow-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <CalendarClock className="w-3.5 h-3.5" aria-hidden="true" />
            Kalender &amp; Reminder
          </button>
        </div>
      )}

      {/* 6 Kartu Area Perubahan dalam section band bernuansa lembut */}
      <section
        aria-label="Daftar 6 Area Perubahan"
        className="mozaig-section-band border border-[#CFE0D6] rounded-2xl p-4 sm:p-5 lg:p-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-4">
          <div className="flex items-start gap-2.5">
            <span
              className="w-1 h-9 rounded-full bg-gradient-to-b from-[#D4AF37] to-[#0E7A3E] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold font-display text-[#0A3A24] tracking-tight">
                6 Area Perubahan Zona Integritas ({quarterLabel})
              </h2>
              <p className="text-xs sm:text-[13px] text-[#4E5E55] mt-0.5">
                {isAdmin
                  ? 'Pilih salah satu kartu area untuk mengisi atau memvalidasi indikator WBBM.'
                  : `Anda dapat membuka dan mengisi formulir khusus Area ${user.areaRoman}.`}
              </p>
            </div>
          </div>
          <span className="text-xs font-semibold text-[#0A5A2E] bg-white/85 border border-[#CFE0D6] rounded-lg px-3 py-1 tabular-nums self-start sm:self-auto">
            36 Indikator Resmi KemenPANRB
          </span>
        </div>

        {loading && !data ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="h-56 bg-white/80 border border-[#CFE0D6] border-t-[3px] border-t-[#D4AF37] rounded-2xl animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 tabular-nums">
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
                  className={`mozaig-surface-hover rounded-2xl border border-t-[3px] border-t-[#C9A227] p-5 flex flex-col justify-between ${
                    isZero
                      ? 'border-[#D32F2F]/45'
                      : !isAdmin && user.areaCode === a.code
                        ? 'border-[#0E7A3E] ring-1 ring-[#0E7A3E]/15'
                        : 'border-[#CFE0D6] hover:border-[#0E7A3E]/55'
                  }`}
                >
                  <div>
                    {/* Top Row: Large Icon + Status Readout */}
                    <div className="flex items-start justify-between gap-3">
                      <div
                        className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border shadow-xs ${
                          isZero
                            ? 'bg-[#FDF2F2] border-[#D32F2F]/30 text-[#D32F2F]'
                            : 'bg-gradient-to-br from-[#ECF6F0] to-[#F7FBF8] border-[#C9A227]/50 text-[#0E7A3E]'
                        }`}
                      >
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </div>

                      <div className="text-right">
                        {isComplete ? (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1E9E4A]">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            Sudah Lengkap
                          </span>
                        ) : isZero ? (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#D32F2F]">
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            Belum Mengisi
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#A67800]">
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
                    <div className="mt-3.5">
                      <p className="text-[11px] font-mono font-bold text-[#85660C]">
                        Area {a.roman} · Bobot {formatNumberId(a.maxTotalArea, 1)}
                      </p>
                      <h3 className="mt-1 text-[15px] font-extrabold font-display text-[#0A3A24] leading-snug">
                        {a.name}
                      </h3>
                      <p className="mt-1 text-xs text-[#5A5A5A] truncate">
                        Koordinator:{' '}
                        <span className="font-semibold text-[#1A1A1A]">{coordinatorLabel}</span>
                      </p>
                    </div>

                    {/* Progress & Scores */}
                    <div className="mt-3.5 space-y-2">
                      <div className="h-2 w-full bg-[#E5EEE8] rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            isComplete
                              ? 'bg-gradient-to-r from-[#168A48] to-[#1E9E4A]'
                              : isZero
                                ? 'bg-[#D32F2F]'
                                : 'bg-gradient-to-r from-[#C9A227] to-[#E8A800]'
                          }`}
                          style={{ width: `${Math.max(isZero ? 0 : 4, a.completenessPct)}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-xs text-[#4E5E55]">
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
                  <div className="mt-4 pt-3.5 border-t border-[#E3ECE6]">
                    {a.canViewDetail ? (
                      <button
                        type="button"
                        onClick={() => onOpenAreaAssessment(a.code, activeQuarter)}
                        className="group w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#0E7A3E] to-[#0A5A2E] hover:from-[#0A5A2E] hover:to-emerald-950 text-white text-xs sm:text-[13px] font-semibold shadow-xs hover:shadow-sm transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                      >
                        <span>
                          {isAdmin ? 'Isi / Validasi Self-Assessment' : 'Isi Self-Assessment'}
                        </span>
                        <ArrowRight
                          className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform"
                          aria-hidden="true"
                        />
                      </button>
                    ) : (
                      <div className="w-full py-2.5 px-4 rounded-xl bg-[#EEF4F0] border border-[#D4E2D9] text-[#5A5A5A] text-xs font-medium flex items-center justify-center gap-1.5">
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
