import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Edit3,
  Lock,
  ShieldAlert,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ApiError, mozaigApi } from '../lib/api';
import { formatDateTimeId, formatNumberId, formatPct } from '../lib/format';
import type {
  AreaCode,
  DashboardPayload,
  QuarterCode,
  QuarterFilter,
  SessionUser,
  WbbmRequirement,
  WbbmReqStatus,
} from '../types/mozaig';

const QUARTER_FILTERS: Array<{ value: QuarterFilter; label: string }> = [
  { value: 'ALL', label: 'Semua TW' },
  { value: 'TW1', label: 'TW I' },
  { value: 'TW2', label: 'TW II' },
  { value: 'TW3', label: 'TW III' },
  { value: 'TW4', label: 'TW IV' },
];

interface DashboardViewProps {
  user: SessionUser;
  quarterFilter: QuarterFilter;
  onChangeQuarterFilter: (q: QuarterFilter) => void;
  onOpenAreaAssessment: (areaCode: AreaCode, quarter?: QuarterCode) => void;
  onOpenReminders: () => void;
  onUnauthorized: () => void;
}

export function DashboardView({
  user,
  quarterFilter,
  onChangeQuarterFilter,
  onOpenAreaAssessment,
  onOpenReminders,
  onUnauthorized,
}: DashboardViewProps) {
  const isAdmin = user.role === 'ketua_tim';
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [editingReq, setEditingReq] = useState<WbbmRequirement | null>(null);
  const [reqStatus, setReqStatus] = useState<WbbmReqStatus>('proses');
  const [reqValue, setReqValue] = useState('');
  const [reqNote, setReqNote] = useState('');
  const [savingReq, setSavingReq] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const payload = await mozaigApi.getDashboard(quarterFilter);
      setData(payload);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onUnauthorized();
        return;
      }
      setErrorMsg(err instanceof Error ? err.message : 'Gagal memuat dashboard.');
    } finally {
      setLoading(false);
    }
  }, [quarterFilter, onUnauthorized]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const openEditReq = (req: WbbmRequirement) => {
    setEditingReq(req);
    setReqStatus(req.status);
    setReqValue(req.currentValue);
    setReqNote(req.note);
  };

  const handleSaveReq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingReq) return;
    setSavingReq(true);
    try {
      await mozaigApi.updateWbbmRequirement(editingReq.id, {
        status: reqStatus,
        currentValue: reqValue,
        note: reqNote,
      });
      setEditingReq(null);
      await loadDashboard();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal memperbarui syarat WBBM.');
    } finally {
      setSavingReq(false);
    }
  };

  if (loading && !data) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-64 bg-[#DCE6E0] rounded animate-pulse" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-white border border-[#D8E1DB] rounded-xl animate-pulse" />
          ))}
        </div>
        <div className="h-80 bg-white border border-[#D8E1DB] rounded-xl animate-pulse" />
      </div>
    );
  }

  if (errorMsg && !data) {
    return (
      <div className="bg-[#FDF2F2] border border-[#D32F2F]/40 rounded-xl p-6 text-[#7F1D1D]">
        <p className="font-semibold text-sm">{errorMsg}</p>
        <button
          type="button"
          onClick={() => void loadDashboard()}
          className="mt-3 px-4 py-2 rounded-lg bg-[#D32F2F] text-white text-xs font-semibold cursor-pointer"
        >
          Muat Ulang
        </button>
      </div>
    );
  }

  if (!data) return null;

  const targetQuarterForJump: QuarterCode =
    quarterFilter === 'ALL' ? data.activeQuarterCode : quarterFilter;

  const barChartData = data.areas.map((a) => ({
    name: `Area ${a.roman}`,
    fullName: `Area ${a.roman} - ${a.name}`,
    pemenuhan: a.pemenuhanPct,
    reform: a.reformPct,
    filledLabel: `${a.filledCount}/${a.totalIndicators}`,
    isZero: a.filledCount === 0,
  }));

  const targetChartData = data.targetVsRealisasi.map((t) => ({
    name: t.label,
    Target: t.targetPct,
    Realisasi: t.realisasiPct,
  }));

  return (
    <div className="space-y-5">
      {/* Header + Quarter Filter */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#0E7A3E]">
            Dashboard Monitoring &amp; Evaluasi · BDK Denpasar {data.year}
          </p>
          <h1 className="mt-1 text-2xl sm:text-[28px] font-bold text-[#1A1A1A] tracking-tight">
            Ringkasan Capaian Zona Integritas
          </h1>
          <p className="mt-1 text-sm text-[#5A5A5A]">
            {isAdmin
              ? 'Menampilkan seluruh 6 Area Perubahan, skor LKE resmi, dan detail kelengkapan.'
              : `Anda dapat melihat rekap menyeluruh serta membuka detail indikator khusus Area ${user.areaRoman}.`}
          </p>
        </div>

        {/* Filter Pilih Triwulan: Semua TW, TW I, TW II, TW III, TW IV */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 self-start lg:self-auto">
          <span className="text-xs font-medium text-[#5A5A5A] whitespace-nowrap">
            Pilih Triwulan:
          </span>
          <div
            className="inline-flex items-center p-1 bg-[#E5ECE7] rounded-lg overflow-x-auto max-w-full border border-[#D8E1DB]"
            role="group"
            aria-label="Filter Triwulan Dashboard"
          >
            {QUARTER_FILTERS.map((qf) => (
              <button
                key={qf.value}
                type="button"
                onClick={() => onChangeQuarterFilter(qf.value)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  quarterFilter === qf.value
                    ? 'bg-[#0E7A3E] text-white'
                    : 'text-[#1A1A1A] hover:text-[#0A5A2E]'
                }`}
              >
                {qf.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Automatic Warning Banner for 0% Unfilled Areas */}
      {data.unfilledAreasWarning.length > 0 && (
        <div
          role="alert"
          className="rounded-xl bg-[#FDF2F2] border border-[#D32F2F]/55 px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[#D32F2F] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold text-[#D32F2F]">
                Peringatan: {data.unfilledAreasWarning.length} Area Belum Mengisi pada{' '}
                {quarterFilter === 'ALL'
                  ? `TW Berjalan (${data.activeQuarterCode.replace('TW', 'TW ')})`
                  : quarterFilter.replace('TW', 'TW ')}
              </p>
              <p className="text-xs text-[#7F1D1D] mt-0.5 leading-relaxed">
                {data.unfilledAreasWarning
                  .map((a) => `Area ${a.roman} (${a.name}) — 0% Belum Mengisi`)
                  .join(' · ')}
                . Segera lakukan tindak lanjut pengisian Self-Assessment.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {isAdmin ? (
              <>
                <button
                  type="button"
                  onClick={() =>
                    onOpenAreaAssessment(
                      data.unfilledAreasWarning[0].code,
                      targetQuarterForJump
                    )
                  }
                  className="px-3.5 py-2 rounded-lg bg-[#D32F2F] hover:bg-red-800 text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
                >
                  Buka Area {data.unfilledAreasWarning[0].roman}
                </button>
                <button
                  type="button"
                  onClick={onOpenReminders}
                  className="px-3.5 py-2 rounded-lg border border-[#D32F2F] bg-white text-[#D32F2F] hover:bg-red-50 text-xs font-semibold whitespace-nowrap cursor-pointer"
                >
                  Buat Pengingat
                </button>
              </>
            ) : data.unfilledAreasWarning.some((a) => a.code === user.areaCode) ? (
              <button
                type="button"
                onClick={() =>
                  onOpenAreaAssessment(user.areaCode as AreaCode, targetQuarterForJump)
                }
                className="px-3.5 py-2 rounded-lg bg-[#D32F2F] hover:bg-red-800 text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
              >
                Isi Area {user.areaRoman} Sekarang
              </button>
            ) : null}
          </div>
        </div>
      )}

      {/* Primary LKE Score Breakdown (4-Column Full-Width KPI Strip — Deep Kemenag Green & Gold) */}
      <section
        aria-label="Skor LKE KemenPANRB"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums"
      >
        <div className="bg-[#0A5A2E] text-white rounded-xl p-5 border border-[#0A5A2E] border-t-[3px] border-t-[#D4AF37] flex flex-col justify-between">
          <p className="text-xs text-[#F4E3A1] font-semibold">Total Nilai LKE (Maks. 100)</p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl sm:text-[36px] font-mono font-bold tracking-tight text-white">
              {formatNumberId(data.totals.nilaiTotal)}
            </span>
            <span className="text-xs text-[#E6F3EB]">/ 100,00</span>
          </div>
          <div className="mt-3 pt-3 border-t border-white/15 flex items-center justify-between text-xs text-[#E6F3EB]">
            <span>Pemenuhan {formatPct(data.totals.avgPemenuhanPct)}</span>
            <span className="text-[#F4E3A1] font-medium">
              Reform {formatPct(data.totals.avgReformPct)}
            </span>
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 border border-[#D8E1DB] border-t-[3px] border-t-[#0E7A3E] flex flex-col justify-between">
          <p className="text-xs text-[#5A5A5A] font-medium">
            Nilai Pengungkit (Maks. {formatNumberId(data.weightPengungkitTotal, 0)})
          </p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-mono font-bold text-[#0A5A2E]">
              {formatNumberId(data.totals.nilaiPengungkit)}
            </span>
            <span className="text-xs text-[#5A5A5A]">
              / {formatNumberId(data.weightPengungkitTotal, 1)}
            </span>
          </div>
          <div className="mt-3">
            <div className="h-2 w-full bg-[#EDF2EE] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#0E7A3E] rounded-full"
                style={{
                  width: `${Math.min(100, data.totals.avgPemenuhanPct)}%`,
                }}
              />
            </div>
            <p className="mt-1.5 text-xs text-[#5A5A5A]">
              % Pemenuhan:{' '}
              <strong className="text-[#0A5A2E]">
                {formatPct(data.totals.avgPemenuhanPct)}
              </strong>
            </p>
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 border border-[#D8E1DB] border-t-[3px] border-t-[#C9A227] flex flex-col justify-between">
          <p className="text-xs text-[#5A5A5A] font-medium">
            Nilai Reform (Maks. {formatNumberId(data.weightReformTotal, 0)})
          </p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-mono font-bold text-[#85660C]">
              {formatNumberId(data.totals.nilaiReform)}
            </span>
            <span className="text-xs text-[#5A5A5A]">
              / {formatNumberId(data.weightReformTotal, 1)}
            </span>
          </div>
          <div className="mt-3">
            <div className="h-2 w-full bg-[#F8F1DA] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#C9A227] rounded-full"
                style={{
                  width: `${Math.min(100, data.totals.avgReformPct)}%`,
                }}
              />
            </div>
            <p className="mt-1.5 text-xs text-[#5A5A5A]">
              % Reform:{' '}
              <strong className="text-[#85660C]">{formatPct(data.totals.avgReformPct)}</strong>
            </p>
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 border border-[#D8E1DB] border-t-[3px] border-t-[#1E9E4A] flex flex-col justify-between">
          <p className="text-xs text-[#5A5A5A] font-medium">
            Nilai Hasil (Maks. {formatNumberId(data.weightHasilTotal, 0)})
          </p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-mono font-bold text-[#0A5A2E]">
              {formatNumberId(data.totals.nilaiHasil)}
            </span>
            <span className="text-xs text-[#5A5A5A]">
              / {formatNumberId(data.weightHasilTotal, 1)}
            </span>
          </div>
          <p className="mt-3 text-xs text-[#5A5A5A] leading-snug">
            Mode {data.hasilMode === 'auto' ? 'otomatis (Area IV–VI)' : 'indeks resmi per TW'} ·{' '}
            <strong className="text-[#1E9E4A]">{data.totals.validatedCount}</strong> tervalidasi
          </p>
        </div>
      </section>

      {/* Rekap Indikator Strip */}
      <section
        aria-label="Rekap kelengkapan indikator"
        className="mozaig-surface border border-[#CFE0D6] rounded-2xl grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-[#E1ECE5] tabular-nums overflow-hidden"
      >
        <div className="px-5 py-4">
          <p className="text-xs text-[#5A5A5A]">Total Indikator</p>
          <p className="mt-1 text-2xl font-mono font-bold text-[#0A5A2E]">
            {data.totals.totalSlots}
          </p>
          <p className="text-[11px] text-[#5A5A5A] mt-0.5">
            {quarterFilter === 'ALL' ? '36 × 4 triwulan' : '36 indikator WBBM'}
          </p>
        </div>
        <div className="px-5 py-4">
          <p className="text-xs text-[#5A5A5A]">Sudah Lengkap (Ya / TB)</p>
          <p className="mt-1 text-2xl font-mono font-bold text-[#1E9E4A]">
            {data.totals.sudahLengkapCount}
          </p>
          <p className="text-[11px] text-[#5A5A5A] mt-0.5">
            {data.totals.sudahLengkapAreas} area penuh terisi
          </p>
        </div>
        <div className="px-5 py-4">
          <p className="text-xs text-[#5A5A5A]">Belum Lengkap (Proses/Belum)</p>
          <p className="mt-1 text-2xl font-mono font-bold text-[#B88400]">
            {data.totals.belumLengkapCount}
          </p>
          <p className="text-[11px] text-[#5A5A5A] mt-0.5">
            {data.totals.belumLengkapAreas} area terisi sebagian
          </p>
        </div>
        <div className="px-5 py-4">
          <p className="text-xs text-[#5A5A5A]">Belum Ada (Kosong)</p>
          <p className="mt-1 text-2xl font-mono font-bold text-[#D32F2F]">
            {data.totals.belumAdaCount}
          </p>
          <p className="text-[11px] text-[#D32F2F] mt-0.5 font-medium">
            {data.totals.belumAdaAreas} area 0% belum isi
          </p>
        </div>
        <div className="px-5 py-4 col-span-2 sm:col-span-1">
          <p className="text-xs text-[#5A5A5A]">Total Responden</p>
          <p className="mt-1 text-2xl font-mono font-bold text-[#0A5A2E]">
            {data.totals.totalRespondents}
          </p>
          <p className="text-[11px] text-[#5A5A5A] mt-0.5">Koordinator pengisi aktif</p>
        </div>
      </section>

      {/* Main Analytics Split: Bar Chart (Kemenag Green + Gold) + Target vs Realisasi */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        {/* Grouped Bar Chart per Area */}
        <section className="xl:col-span-7 mozaig-surface border border-[#CFE0D6] border-t-[3px] border-t-[#C9A227] rounded-2xl p-5 flex flex-col">
          <div className="mb-5">
            <h2 className="text-base sm:text-lg font-bold text-[#1A1A1A]">
              Nilai Rata-rata per Area (% Pemenuhan vs % Reform)
            </h2>
            <p className="text-xs text-[#5A5A5A] mt-0.5">
              Memisahkan capaian Self-Assessment (% Pemenuhan) dengan perubahan yang dirasakan (%
              Reform). Area 0% tetap ditampilkan.
            </p>
          </div>

          <div className="w-full h-[300px] sm:h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={barChartData}
                margin={{ top: 8, right: 12, left: -12, bottom: 8 }}
                barGap={4}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E5ECE7" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#1A1A1A', fontSize: 12, fontWeight: 500 }}
                  axisLine={{ stroke: '#C6D4CB' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tickFormatter={(v: number) => `${v}%`}
                  tick={{ fill: '#5A5A5A', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#F1F8F4' }}
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #C6D4CB',
                    fontSize: '12px',
                    backgroundColor: '#FFFFFF',
                  }}
                  formatter={(value, name) => [
                    `${Number(value ?? 0).toFixed(1)}%`,
                    name === 'pemenuhan' ? '% Pemenuhan (SA)' : '% Reform',
                  ]}
                  labelFormatter={(label) => {
                    const found = barChartData.find((b) => b.name === label);
                    if (!found) return String(label);
                    return found.isZero
                      ? `${found.fullName} — Belum Mengisi (0%)`
                      : `${found.fullName} (${found.filledLabel} indikator)`;
                  }}
                />
                <Legend
                  wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }}
                  formatter={(val) =>
                    val === 'pemenuhan'
                      ? '% Pemenuhan (Self-Assessment)'
                      : '% Reform (Perubahan Dirasakan)'
                  }
                />
                <Bar
                  dataKey="pemenuhan"
                  fill="#0E7A3E"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={28}
                  minPointSize={2}
                />
                <Bar
                  dataKey="reform"
                  fill="#C9A227"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={28}
                  minPointSize={2}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          {data.areas.some((a) => a.filledCount === 0) && (
            <p className="mt-2 text-xs text-[#D32F2F] font-semibold">
              Catatan grafik:{' '}
              {data.areas
                .filter((a) => a.filledCount === 0)
                .map((a) => `Area ${a.roman} (${a.shortName})`)
                .join(', ')}{' '}
              bernilai 0% (Belum Mengisi - Segera Tindak Lanjut).
            </p>
          )}
        </section>

        {/* Panel Target vs Realisasi */}
        <section className="xl:col-span-5 mozaig-surface border border-[#CFE0D6] border-t-[3px] border-t-[#C9A227] rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#1A1A1A]">
              Target vs Realisasi Triwulan
            </h2>
            <p className="text-xs text-[#5A5A5A] mt-0.5">
              Target bertahap: TW I 25% · TW II 50% · TW III 75% · TW IV 100%
            </p>

            {/* Current Selected Highlight */}
            <div className="mt-4 py-3.5 border-y border-[#E5ECE7] grid grid-cols-3 gap-3 tabular-nums">
              <div>
                <p className="text-[11px] text-[#5A5A5A]">Target</p>
                <p className="text-lg font-mono font-bold text-[#1A1A1A]">
                  {formatPct(data.currentTarget.targetPct, 0)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#5A5A5A]">Realisasi</p>
                <p className="text-lg font-mono font-bold text-[#0A5A2E]">
                  {formatPct(data.currentTarget.realisasiPct)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#5A5A5A]">Selisih</p>
                <p
                  className={`text-lg font-mono font-bold ${
                    data.currentTarget.selisihPct >= 0
                      ? 'text-[#1E9E4A]'
                      : 'text-[#D32F2F]'
                  }`}
                >
                  {data.currentTarget.selisihPct >= 0 ? '+' : ''}
                  {formatPct(data.currentTarget.selisihPct)}
                </p>
              </div>
            </div>

            <div className="mt-4 w-full h-[155px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={targetChartData}
                  margin={{ top: 4, right: 6, left: -18, bottom: 0 }}
                  barGap={3}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5ECE7" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: '#1A1A1A', fontSize: 11 }}
                    axisLine={{ stroke: '#C6D4CB' }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fill: '#5A5A5A', fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(v) => `${Number(v ?? 0).toFixed(1)}%`}
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid #C6D4CB',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="Target" fill="#CBD7CF" radius={[3, 3, 0, 0]} maxBarSize={20} />
                  <Bar dataKey="Realisasi" fill="#0E7A3E" radius={[3, 3, 0, 0]} maxBarSize={20} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="mt-4 divide-y divide-[#E5ECE7] text-xs tabular-nums">
            {data.targetVsRealisasi.map((t) => (
              <div
                key={t.quarterCode}
                className={`py-2 flex items-center justify-between gap-2 ${
                  t.isSelected ? 'font-semibold text-[#0A5A2E]' : 'text-[#5A5A5A]'
                }`}
              >
                <span className="whitespace-nowrap">
                  {t.label} <span className="font-normal text-[#5A5A5A]">({t.period})</span>
                </span>
                <div className="flex items-center gap-3 font-mono">
                  <span>T {t.targetPct}%</span>
                  <span className="text-[#0A5A2E]">R {formatPct(t.realisasiPct)}</span>
                  <span
                    className={`w-16 text-right font-semibold ${
                      t.selisihPct >= 0 ? 'text-[#1E9E4A]' : 'text-[#D32F2F]'
                    }`}
                  >
                    {t.selisihPct >= 0 ? '+' : ''}
                    {t.selisihPct.toFixed(1)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Tabel Kelengkapan LKE per Area (ALWAYS shows all 6 areas, 0% prominently RED) */}
      <section className="mozaig-surface border border-[#CFE0D6] rounded-2xl overflow-hidden">
        <div className="px-5 py-4 sm:px-6 border-b border-[#E5ECE7] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#1A1A1A]">
              Kelengkapan LKE &amp; Capaian per Area
            </h2>
            <p className="text-xs text-[#5A5A5A] mt-0.5">
              Hijau: Sudah Lengkap · Kuning: Belum Lengkap · Merah: Belum Ada (0% tetap ditampilkan)
            </p>
          </div>
          <p className="text-xs font-mono font-semibold text-[#0A5A2E] tabular-nums">
            {data.totals.filledIndicators}/{data.totals.totalSlots} total indikator terisi
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[820px]">
            <thead>
              <tr className="bg-[#0A5A2E] text-white border-b-2 border-[#C9A227] text-[12px] font-semibold">
                <th className="py-3.5 px-5">Area Perubahan</th>
                <th className="py-3.5 px-4 text-right">Responden</th>
                <th className="py-3.5 px-4 text-right">Terisi</th>
                <th className="py-3.5 px-4 text-right">% Pemenuhan</th>
                <th className="py-3.5 px-4 text-right">% Reform</th>
                <th className="py-3.5 px-4 text-right">Skor LKE</th>
                <th className="py-3.5 px-4">Kelengkapan LKE</th>
                <th className="py-3.5 px-5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5ECE7] text-sm tabular-nums">
              {data.areas.map((a) => {
                const isZero = a.completenessStatus === 'belum_ada';
                const isComplete = a.completenessStatus === 'sudah_lengkap';
                return (
                  <tr
                    key={a.code}
                    className={`transition-colors ${
                      isZero ? 'bg-[#FDF2F2] hover:bg-red-50' : 'hover:bg-[#F1F8F4]/70'
                    }`}
                  >
                    <td className="py-3.5 px-5">
                      <p className="font-semibold text-[#1A1A1A]">
                        Area {a.roman} — {a.name}
                      </p>
                      <p className="text-xs text-[#5A5A5A] mt-0.5">
                        {a.lastUpdatedAt
                          ? `Update: ${formatDateTimeId(a.lastUpdatedAt)}`
                          : 'Belum ada pembaruan pada periode ini'}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-xs text-[#1A1A1A]">
                      {a.respondentCount}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-xs font-semibold text-[#0A5A2E]">
                      {a.filledCount}/{a.totalIndicators}
                    </td>
                    <td
                      className={`py-3.5 px-4 text-right font-mono font-semibold ${
                        isZero ? 'text-[#D32F2F]' : 'text-[#0A5A2E]'
                      }`}
                    >
                      {formatPct(a.pemenuhanPct)}
                    </td>
                    <td
                      className={`py-3.5 px-4 text-right font-mono font-semibold ${
                        isZero ? 'text-[#D32F2F]' : 'text-[#85660C]'
                      }`}
                    >
                      {formatPct(a.reformPct)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-xs text-[#5A5A5A]">
                      <span className="font-semibold text-[#0A5A2E]">
                        {formatNumberId(a.scoreTotalArea)}
                      </span>{' '}
                      <span>/ {formatNumberId(a.maxTotalArea, 1)}</span>
                    </td>
                    <td className="py-3.5 px-4">
                      {isComplete ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E9E4A]">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          Sudah Lengkap
                        </span>
                      ) : isZero ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D32F2F]">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          Belum Mengisi - Segera Tindak Lanjut
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A67800]">
                          <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          Belum Lengkap
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      {a.canViewDetail ? (
                        <button
                          type="button"
                          onClick={() => onOpenAreaAssessment(a.code, targetQuarterForJump)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0E7A3E] hover:bg-[#0A5A2E] text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
                        >
                          <span>{isAdmin ? 'Buka & Validasi' : 'Buka Area Saya'}</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs text-[#5A5A5A] whitespace-nowrap">
                          <Lock className="w-3 h-3" aria-hidden="true" />
                          Detail terbatas
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="px-5 py-3 sm:px-6 bg-[#F3F6F4] border-t border-[#E5ECE7] text-xs text-[#5A5A5A]">
          {data.formulaNote}
        </div>
      </section>

      {/* Syarat Mutlak WBBM KemenPANRB (6 Prerequisites Warning & Status Panel) */}
      <section className="mozaig-surface border border-[#CFE0D6] rounded-2xl overflow-hidden">
        <div className="px-5 py-4 sm:px-6 border-b border-[#C9A227]/60 bg-[#FCF9EF] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="w-5 h-5 text-[#85660C] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h2 className="text-sm sm:text-base font-bold text-[#1A1A1A]">
                Peringatan Syarat Wajib WBBM (KemenPANRB)
              </h2>
              <p className="text-xs text-[#5A5A5A] mt-0.5">
                Seluruh 6 prasyarat berikut wajib dipenuhi agar unit kerja dapat diusulkan menuju
                WBBM.
              </p>
            </div>
          </div>
          <span className="text-xs font-mono font-bold text-[#0A5A2E] tabular-nums whitespace-nowrap">
            {data.wbbmRequirements.filter((w) => w.status === 'terpenuhi').length}/
            {data.wbbmRequirements.length} terpenuhi
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 divide-y md:divide-y-0 divide-[#E5ECE7]">
          {data.wbbmRequirements.map((req, idx) => (
            <div
              key={req.id}
              className={`p-5 flex flex-col justify-between gap-2 ${
                idx % 3 !== 0 ? 'lg:border-l lg:border-[#E5ECE7]' : ''
              } ${idx >= 3 ? 'lg:border-t lg:border-[#E5ECE7]' : ''} ${
                idx % 2 === 1 ? 'md:border-l md:border-[#E5ECE7]' : ''
              } ${idx >= 2 ? 'md:border-t md:border-[#E5ECE7]' : ''}`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-[#1A1A1A]">{req.title}</p>
                  <span
                    className={`text-xs font-semibold whitespace-nowrap shrink-0 ${
                      req.status === 'terpenuhi'
                        ? 'text-[#1E9E4A]'
                        : req.status === 'perhatian'
                          ? 'text-[#D32F2F]'
                          : 'text-[#A67800]'
                    }`}
                  >
                    {req.status === 'terpenuhi'
                      ? 'Terpenuhi'
                      : req.status === 'perhatian'
                        ? 'Perlu Aksi'
                        : 'Proses'}
                  </span>
                </div>
                <p className="text-xs text-[#5A5A5A] mt-1">
                  Syarat: <strong className="text-[#1A1A1A]">{req.threshold}</strong> · Saat ini:{' '}
                  <span className="font-semibold text-[#0A5A2E]">{req.currentValue}</span>
                </p>
                {req.note && (
                  <p className="text-xs text-[#5A5A5A] mt-1.5 leading-relaxed">{req.note}</p>
                )}
              </div>

              {isAdmin && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => openEditReq(req)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E7A3E] hover:text-[#0A5A2E] cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                    Perbarui status
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Edit WBBM Prerequisite Modal (Ketua Tim only) */}
      {editingReq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="w-full max-w-md bg-white border border-[#D8E1DB] border-t-4 border-t-[#C9A227] rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E5ECE7] flex items-center justify-between">
              <h3 className="text-base font-bold text-[#1A1A1A]">
                Perbarui {editingReq.title}
              </h3>
              <button
                type="button"
                onClick={() => setEditingReq(null)}
                aria-label="Tutup"
                className="p-1.5 rounded-lg text-[#5A5A5A] hover:bg-[#F3F6F4] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveReq} className="p-5 space-y-4">
              <p className="text-xs text-[#5A5A5A]">
                Ambang batas KemenPANRB: <strong className="text-[#1A1A1A]">{editingReq.threshold}</strong>
              </p>
              <div>
                <label className="block text-xs font-semibold text-[#1A1A1A] mb-1.5">
                  Status
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      ['terpenuhi', 'Terpenuhi'],
                      ['proses', 'Proses'],
                      ['perhatian', 'Perlu Aksi'],
                    ] as Array<[WbbmReqStatus, string]>
                  ).map(([val, lbl]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setReqStatus(val)}
                      className={`py-2 rounded-lg text-xs font-semibold border cursor-pointer ${
                        reqStatus === val
                          ? 'bg-[#0E7A3E] text-white border-[#0E7A3E]'
                          : 'bg-white text-[#1A1A1A] border-[#C6D4CB]'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label
                  htmlFor="req-value"
                  className="block text-xs font-semibold text-[#1A1A1A] mb-1.5"
                >
                  Capaian Saat Ini
                </label>
                <input
                  id="req-value"
                  type="text"
                  required
                  maxLength={160}
                  value={reqValue}
                  onChange={(e) => setReqValue(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-[#C6D4CB] text-sm focus:outline-none focus:border-[#0E7A3E]"
                />
              </div>
              <div>
                <label
                  htmlFor="req-note"
                  className="block text-xs font-semibold text-[#1A1A1A] mb-1.5"
                >
                  Catatan Singkat
                </label>
                <textarea
                  id="req-note"
                  rows={3}
                  maxLength={500}
                  value={reqNote}
                  onChange={(e) => setReqNote(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#C6D4CB] text-sm focus:outline-none focus:border-[#0E7A3E]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingReq(null)}
                  className="px-4 py-2 rounded-lg bg-white border border-[#0E7A3E] text-xs font-semibold text-[#0E7A3E] hover:bg-[#F1F8F4] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingReq}
                  className="px-4 py-2 rounded-lg bg-[#0E7A3E] hover:bg-[#0A5A2E] text-white text-xs font-semibold cursor-pointer"
                >
                  {savingReq ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
