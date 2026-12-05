import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  BellPlus,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Edit3,
  Eye,
  Trash2,
  X,
} from 'lucide-react';
import { ApiError, mozaigApi } from '../lib/api';
import {
  copyTextToClipboard,
  formatDateId,
  formatDateTimeId,
  formatNumberId,
  formatPct,
  indicatorStatusLabel,
  quarterStatusLabel,
  validationStatusLabel,
} from '../lib/format';
import type {
  MilestoneRecord,
  QuarterCode,
  QuarterlyReportDetail,
  QuarterlyReportRow,
  QuarterRecord,
  QuarterStatus,
  ReminderRecord,
  SessionUser,
} from '../types/mozaig';

interface ReportsRemindersViewProps {
  user: SessionUser;
  mode: 'laporan' | 'kalender';
  onSwitchMode: (mode: 'laporan' | 'kalender') => void;
  onUnauthorized: () => void;
}

function buildDefaultReminderText(quarter: QuarterRecord, targetArea: string): string {
  const deadlineFormatted = formatDateId(quarter.deadlineDate);
  const unfilledNames =
    quarter.unfilledAreas.length > 0
      ? quarter.unfilledAreas.map((a) => `Area ${a.roman} (${a.name})`).join(', ')
      : 'seluruh area yang masih dalam proses penyempurnaan';

  return `Yth. ${targetArea} Tim ZI BDK Denpasar.\n\nMengingatkan jadwal pengisian Self-Assessment MOZAIG untuk ${quarter.label} (${quarter.period}) dengan batas waktu ${deadlineFormatted}.\nStatus saat ini: ${quarter.filledIndicators}/${quarter.totalIndicators} indikator terisi (${quarter.filledAreas}/6 area mulai mengisi).\nPerhatian khusus: ${unfilledNames}.\n\nMohon segera melengkapi status indikator, nilai % Pemenuhan, % Reform, catatan bukti (teks), dan tindak lanjut di aplikasi MOZAIG.\n\nTerima kasih atas komitmen bersama menuju WBBM.\nTim Zona Integritas BDK Denpasar`;
}

export function ReportsRemindersView({
  user,
  mode,
  onSwitchMode,
  onUnauthorized,
}: ReportsRemindersViewProps) {
  const isAdmin = user.role === 'ketua_tim';

  const [quarters, setQuarters] = useState<QuarterRecord[]>([]);
  const [milestones, setMilestones] = useState<MilestoneRecord[]>([]);
  const [reminders, setReminders] = useState<ReminderRecord[]>([]);
  const [reports, setReports] = useState<QuarterlyReportRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Reminder modal state
  const [reminderQuarter, setReminderQuarter] = useState<QuarterRecord | null>(null);
  const [targetArea, setTargetArea] = useState('');
  const [remindDate, setRemindDate] = useState('');
  const [messageText, setMessageText] = useState('');
  const [savingReminder, setSavingReminder] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Edit quarter modal (Admin)
  const [editingQuarter, setEditingQuarter] = useState<QuarterRecord | null>(null);
  const [qStatus, setQStatus] = useState<QuarterStatus>('berjalan');
  const [qDeadline, setQDeadline] = useState('');
  const [savingQuarter, setSavingQuarter] = useState(false);

  // Edit milestone modal (Admin)
  const [editingMilestone, setEditingMilestone] = useState<MilestoneRecord | null>(null);
  const [mDate, setMDate] = useState('');
  const [mPic, setMPic] = useState('');
  const [mStatus, setMStatus] = useState<QuarterStatus>('berjalan');
  const [mQuarter, setMQuarter] = useState<QuarterCode>('TW4');
  const [savingMilestone, setSavingMilestone] = useState(false);

  // Detailed quarterly report panel
  const [selectedDetailCode, setSelectedDetailCode] = useState<QuarterCode | null>(null);
  const [reportDetail, setReportDetail] = useState<QuarterlyReportDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const [schedRes, repRes] = await Promise.all([
        mozaigApi.getSchedule(),
        mozaigApi.getQuarterlyReports(),
      ]);
      setQuarters(schedRes.quarters);
      setMilestones(schedRes.milestones);
      setReminders(schedRes.reminders);
      setReports(repRes.reports);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onUnauthorized();
        return;
      }
      setErrorMsg(err instanceof Error ? err.message : 'Gagal memuat jadwal & laporan.');
    } finally {
      setLoading(false);
    }
  }, [onUnauthorized]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const openReminderModal = (q: QuarterRecord) => {
    const defaultTarget =
      q.unfilledAreas.length > 0
        ? `Koordinator ${q.unfilledAreas.map((a) => `Area ${a.roman}`).join(', ')}`
        : 'Seluruh Koordinator Area I–VI';
    setReminderQuarter(q);
    setTargetArea(defaultTarget);
    setRemindDate(q.deadlineDate);
    setMessageText(buildDefaultReminderText(q, defaultTarget));
  };

  const handleSaveReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reminderQuarter) return;
    setSavingReminder(true);
    try {
      await mozaigApi.createReminder({
        quarterCode: reminderQuarter.code,
        targetArea,
        remindDate,
        messageText,
      });
      setReminderQuarter(null);
      await loadAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menyimpan pengingat.');
    } finally {
      setSavingReminder(false);
    }
  };

  const handleCopyText = async (key: string, text: string) => {
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopiedId(key);
      setTimeout(() => setCopiedId((prev) => (prev === key ? null : prev)), 2500);
    }
  };

  const handleDeleteReminder = async (id: number) => {
    try {
      await mozaigApi.deleteReminder(id);
      setReminders((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menghapus pengingat.');
    }
  };

  const handleSaveQuarter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingQuarter) return;
    setSavingQuarter(true);
    try {
      await mozaigApi.updateQuarter(editingQuarter.code, {
        status: qStatus,
        deadlineDate: qDeadline,
      });
      setEditingQuarter(null);
      await loadAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal memperbarui jadwal triwulan.');
    } finally {
      setSavingQuarter(false);
    }
  };

  const handleSaveMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMilestone) return;
    setSavingMilestone(true);
    try {
      await mozaigApi.updateMilestone(editingMilestone.id, {
        scheduleDate: mDate,
        pic: mPic,
        status: mStatus,
        quarterCode: mQuarter,
      });
      setEditingMilestone(null);
      await loadAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal memperbarui tahapan monev.');
    } finally {
      setSavingMilestone(false);
    }
  };

  const handleOpenDetail = async (code: QuarterCode) => {
    setSelectedDetailCode(code);
    setLoadingDetail(true);
    try {
      const detail = await mozaigApi.getQuarterlyReportDetail(code);
      setReportDetail(detail);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onUnauthorized();
        return;
      }
      setErrorMsg(err instanceof Error ? err.message : 'Gagal memuat detail laporan triwulan.');
    } finally {
      setLoadingDetail(false);
    }
  };

  const runningQuarter = quarters.find((q) => q.status === 'berjalan') ?? quarters[3];

  return (
    <div className="space-y-5">
      {/* Header + Mode Switcher */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#0E7A3E]">
            {mode === 'laporan'
              ? 'Rekapitulasi Evaluasi Triwulanan · Tahun 2026'
              : 'Kalender Kerja Itjen & Pengingat · Tahun 2026'}
          </p>
          <h1 className="mt-1 text-2xl sm:text-[28px] font-bold text-[#1A1A1A] tracking-tight">
            {mode === 'laporan' ? 'Laporan Triwulan (TW I–IV)' : 'Kalender Monev & Reminder'}
          </h1>
          <p className="mt-1 text-sm text-[#5A5A5A]">
            {mode === 'laporan'
              ? 'Tinjau capaian rata-rata, area terkuat dan terlemah, serta detail catatan bukti tiap triwulan.'
              : 'Pantau jadwal Monev TW I–IV, buat dan salin teks pengingat resmi, serta ikuti 7 tahapan kalender kerja Itjen.'}
          </p>
        </div>

        <div className="inline-flex items-center p-1 bg-[#E5ECE7] border border-[#D8E1DB] rounded-lg self-start md:self-auto shrink-0">
          <button
            type="button"
            onClick={() => onSwitchMode('laporan')}
            className={`px-3.5 py-2 rounded-md text-xs font-semibold whitespace-nowrap cursor-pointer ${
              mode === 'laporan'
                ? 'bg-[#0E7A3E] text-white'
                : 'text-[#1A1A1A] hover:text-[#0A5A2E]'
            }`}
          >
            Laporan TW
          </button>
          <button
            type="button"
            onClick={() => onSwitchMode('kalender')}
            className={`px-3.5 py-2 rounded-md text-xs font-semibold whitespace-nowrap cursor-pointer ${
              mode === 'kalender'
                ? 'bg-[#0E7A3E] text-white'
                : 'text-[#1A1A1A] hover:text-[#0A5A2E]'
            }`}
          >
            Kalender &amp; Reminder
          </button>
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-lg bg-[#FDF2F2] border border-[#D32F2F]/45 px-4 py-3 text-sm text-[#D32F2F] flex items-center gap-2"
        >
          <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Automatic Warning Banner if any Area hasn't filled in running quarter */}
      {runningQuarter && runningQuarter.unfilledAreas.length > 0 && (
        <div
          role="alert"
          className="rounded-xl bg-[#FDF2F2] border border-[#D32F2F]/55 px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[#D32F2F] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold text-[#D32F2F]">
                Peringatan Otomatis {runningQuarter.label} ({runningQuarter.period}):{' '}
                {runningQuarter.unfilledAreas.length} Area Belum Mengisi
              </p>
              <p className="text-xs text-[#7F1D1D] mt-0.5">
                {runningQuarter.unfilledAreas
                  .map((a) => `Area ${a.roman} - ${a.name}`)
                  .join(' · ')}{' '}
                · Batas waktu: <strong>{formatDateId(runningQuarter.deadlineDate)}</strong>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => openReminderModal(runningQuarter)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#D32F2F] hover:bg-red-800 text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BellPlus className="w-3.5 h-3.5" aria-hidden="true" />
            Set Reminder {runningQuarter.label}
          </button>
        </div>
      )}

      {/* ======================= MODE: LAPORAN TW ======================= */}
      {mode === 'laporan' && (
        <>
          <section className="mozaig-surface border border-[#CFE0D6] rounded-2xl overflow-hidden">
            <div className="px-5 py-4 sm:px-6 border-b border-[#E5ECE7]">
              <h2 className="text-base sm:text-lg font-bold text-[#1A1A1A]">
                Tabel Laporan Per Triwulan
              </h2>
              <p className="text-xs text-[#5A5A5A] mt-0.5">
                Klik <strong>Lihat Detail</strong> untuk memeriksa nilai per Area serta daftar
                catatan bukti dan tindak lanjut.
              </p>
            </div>

            {loading ? (
              <div className="p-8 space-y-3">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-12 bg-[#EDF2EE] rounded animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[820px]">
                  <thead>
                    <tr className="bg-[#0A5A2E] text-white border-b-2 border-[#C9A227] text-xs font-semibold">
                      <th className="py-3.5 px-5">Triwulan</th>
                      <th className="py-3.5 px-4 text-right">Responden</th>
                      <th className="py-3.5 px-4 text-right">Nilai Rata-rata</th>
                      <th className="py-3.5 px-4">Area Terkuat</th>
                      <th className="py-3.5 px-4">Area Terlemah</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-5 text-right">Detail</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5ECE7] text-sm tabular-nums">
                    {reports.map((row) => (
                      <tr
                        key={row.quarterCode}
                        className={`hover:bg-[#F1F8F4]/70 ${
                          selectedDetailCode === row.quarterCode ? 'bg-[#F1F8F4]' : ''
                        }`}
                      >
                        <td className="py-3.5 px-5">
                          <p className="font-bold text-[#0A5A2E]">{row.label}</p>
                          <p className="text-xs text-[#5A5A5A]">
                            {row.period} · {row.filledIndicators}/{row.totalIndicators} indikator
                          </p>
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono text-xs text-[#1A1A1A]">
                          {row.totalRespondents}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <p className="font-mono font-bold text-[#0A5A2E]">
                            {formatNumberId(row.nilaiTotal)}
                          </p>
                          <p className="text-[11px] text-[#5A5A5A] font-mono">
                            P {formatPct(row.avgPemenuhanPct)} · R {formatPct(row.avgReformPct)}
                          </p>
                        </td>
                        <td className="py-3.5 px-4 text-xs">
                          {row.strongestArea ? (
                            <>
                              <p className="font-semibold text-[#0A5A2E]">
                                Area {row.strongestArea.roman} — {row.strongestArea.name}
                              </p>
                              <p className="font-mono text-[#1E9E4A] font-semibold mt-0.5">
                                {formatPct(row.strongestArea.scorePct)}
                              </p>
                            </>
                          ) : (
                            <span className="text-[#5A5A5A]">Belum ada data</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-xs">
                          {row.weakestArea ? (
                            <>
                              <p
                                className={`font-semibold ${
                                  row.weakestArea.scorePct === 0
                                    ? 'text-[#D32F2F]'
                                    : 'text-[#A67800]'
                                }`}
                              >
                                Area {row.weakestArea.roman} — {row.weakestArea.name}
                              </p>
                              <p
                                className={`font-mono font-semibold mt-0.5 ${
                                  row.weakestArea.scorePct === 0
                                    ? 'text-[#D32F2F]'
                                    : 'text-[#A67800]'
                                }`}
                              >
                                {formatPct(row.weakestArea.scorePct)}
                                {row.weakestArea.scorePct === 0 ? ' · Belum Mengisi' : ''}
                              </p>
                            </>
                          ) : (
                            <span className="text-[#5A5A5A]">—</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          {row.isComplete ? (
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E9E4A]">
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                              Lengkap
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A67800]">
                              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                              Belum Lengkap
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          <button
                            type="button"
                            onClick={() => void handleOpenDetail(row.quarterCode)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0E7A3E] hover:bg-[#0A5A2E] text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                            Lihat Detail
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Detail Laporan TW Panel */}
          {selectedDetailCode && (
            <section className="bg-white border border-[#0A5A2E] rounded-xl overflow-hidden">
              <div className="px-5 py-4 sm:px-6 bg-[#0A5A2E] text-white border-b-2 border-[#C9A227] flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-bold font-display">
                    Detail Laporan {reportDetail?.quarter.label ?? selectedDetailCode} (
                    {reportDetail?.quarter.period ?? '2026'})
                  </h3>
                  <p className="text-xs text-[#E6F3EB] mt-0.5">
                    {reportDetail?.restrictedToArea
                      ? `Menampilkan rekap seluruh area; daftar catatan bukti & tindak lanjut dibatasi khusus Area ${user.areaRoman}.`
                      : 'Menampilkan nilai semua area beserta seluruh catatan bukti dan tindak lanjut.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDetailCode(null);
                    setReportDetail(null);
                  }}
                  aria-label="Tutup detail laporan"
                  className="p-2 rounded-lg text-white hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {loadingDetail || !reportDetail ? (
                <div className="p-8 text-center text-sm text-[#5A5A5A]">
                  Memuat detail laporan triwulan...
                </div>
              ) : (
                <div className="divide-y divide-[#E5ECE7]">
                  {/* Summary Strip */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#E5ECE7] tabular-nums">
                    <div className="p-4 sm:px-6">
                      <p className="text-xs text-[#5A5A5A]">Total Nilai LKE</p>
                      <p className="mt-1 text-xl font-mono font-bold text-[#0A5A2E]">
                        {formatNumberId(reportDetail.totals.nilaiTotal)} / 100
                      </p>
                    </div>
                    <div className="p-4 sm:px-6">
                      <p className="text-xs text-[#5A5A5A]">Pengungkit</p>
                      <p className="mt-1 text-xl font-mono font-bold text-[#0A5A2E]">
                        {formatNumberId(reportDetail.totals.nilaiPengungkit)} / 60
                      </p>
                    </div>
                    <div className="p-4 sm:px-6">
                      <p className="text-xs text-[#5A5A5A]">Reform</p>
                      <p className="mt-1 text-xl font-mono font-bold text-[#85660C]">
                        {formatNumberId(reportDetail.totals.nilaiReform)} / 30
                      </p>
                    </div>
                    <div className="p-4 sm:px-6">
                      <p className="text-xs text-[#5A5A5A]">Hasil</p>
                      <p className="mt-1 text-xl font-mono font-bold text-[#0A5A2E]">
                        {formatNumberId(reportDetail.totals.nilaiHasil)} / 10
                      </p>
                    </div>
                  </div>

                  {/* Per-Area Table inside Detail */}
                  <div className="p-5 sm:p-6">
                    <h4 className="text-sm font-bold text-[#1A1A1A] mb-3">
                      Nilai per Area ({reportDetail.quarter.label})
                    </h4>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs tabular-nums min-w-[600px]">
                        <thead>
                          <tr className="bg-[#0A5A2E] text-white border-b-2 border-[#C9A227]">
                            <th className="py-2.5 px-3 font-semibold">Area</th>
                            <th className="py-2.5 px-3 text-right font-semibold">Terisi</th>
                            <th className="py-2.5 px-3 text-right font-semibold">% Pemenuhan</th>
                            <th className="py-2.5 px-3 text-right font-semibold">% Reform</th>
                            <th className="py-2.5 px-3 text-right font-semibold">Pengungkit</th>
                            <th className="py-2.5 px-3 text-right font-semibold">Reform</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E5ECE7]">
                          {reportDetail.areas.map((a) => (
                            <tr
                              key={a.code}
                              className={a.filledCount === 0 ? 'bg-[#FDF2F2]' : ''}
                            >
                              <td className="py-2.5 px-3 font-medium text-[#1A1A1A]">
                                Area {a.roman} — {a.name}
                                {a.filledCount === 0 && (
                                  <span className="ml-2 text-[#D32F2F] font-semibold">
                                    (Belum Mengisi)
                                  </span>
                                )}
                              </td>
                              <td className="py-2.5 px-3 text-right font-mono">
                                {a.filledCount}/{a.totalIndicators}
                              </td>
                              <td className="py-2.5 px-3 text-right font-mono font-semibold text-[#0A5A2E]">
                                {formatPct(a.pemenuhanPct)}
                              </td>
                              <td className="py-2.5 px-3 text-right font-mono font-semibold text-[#85660C]">
                                {formatPct(a.reformPct)}
                              </td>
                              <td className="py-2.5 px-3 text-right font-mono">
                                {formatNumberId(a.scorePengungkit)}
                              </td>
                              <td className="py-2.5 px-3 text-right font-mono">
                                {formatNumberId(a.scoreReform)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Daftar Catatan Bukti & Tindak Lanjut */}
                  <div className="p-5 sm:p-6">
                    <h4 className="text-sm font-bold text-[#1A1A1A] mb-3">
                      Daftar Catatan Bukti &amp; Tindak Lanjut ({reportDetail.notes.length}{' '}
                      indikator)
                    </h4>
                    <div className="divide-y divide-[#E5ECE7]">
                      {reportDetail.notes.map((n) => (
                        <div key={n.indicatorId} className="py-3.5 space-y-1.5 text-xs">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="font-semibold text-[#1A1A1A]">
                              <span className="font-mono text-[#0A5A2E] mr-1.5">
                                {n.indicatorId}
                              </span>
                              Area {n.areaRoman} · {n.indicatorTitle}
                            </p>
                            <span className="font-mono text-[#5A5A5A] tabular-nums whitespace-nowrap">
                              {indicatorStatusLabel(n.status)} · P {n.score} · R {n.reformScore} ·{' '}
                              <strong
                                className={
                                  n.status === null
                                    ? 'text-[#D32F2F]'
                                    : n.validationStatus === 'tervalidasi'
                                      ? 'text-[#1E9E4A]'
                                      : n.validationStatus === 'revisi'
                                        ? 'text-[#D32F2F]'
                                        : 'text-[#A67800]'
                                }
                              >
                                {n.status === null
                                  ? 'Belum Diisi'
                                  : validationStatusLabel(n.validationStatus)}
                              </strong>
                            </span>
                          </div>
                          {n.status === null ? (
                            <p className="text-[#D32F2F] italic">
                              Belum diisi — segera tindak lanjut oleh Koordinator Area {n.areaRoman}.
                            </p>
                          ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1 text-[#1A1A1A]">
                              <div>
                                <span className="font-semibold text-[#5A5A5A]">
                                  Catatan Bukti:{' '}
                                </span>
                                {n.evidenceNote || '—'}
                              </div>
                              <div>
                                <span className="font-semibold text-[#5A5A5A]">
                                  Tindak Lanjut:{' '}
                                </span>
                                {n.followUpNote || '—'}
                              </div>
                            </div>
                          )}
                          {n.validatorNote && (
                            <p className="text-[#5A5A5A]">
                              <span className="font-semibold text-[#85660C]">
                                Catatan Ketua Tim:{' '}
                              </span>
                              {n.validatorNote}
                            </p>
                          )}
                          {n.updatedAt && (
                            <p className="text-[11px] text-[#5A5A5A]">
                              Diisi oleh {n.updatedBy ?? '—'} · {formatDateTimeId(n.updatedAt)}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </section>
          )}
        </>
      )}

      {/* ======================= MODE: KALENDER MONEV ======================= */}
      {mode === 'kalender' && (
        <>
          {/* 4 Kartu Jadwal Monev (TW I - TW IV) */}
          <section aria-label="Jadwal Monev Triwulan">
            <h2 className="text-base sm:text-lg font-bold text-[#1A1A1A] mb-3.5">
              Jadwal Monev Triwulan 2026
            </h2>
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="h-52 bg-white border border-[#D8E1DB] rounded-xl animate-pulse"
                  />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 tabular-nums">
                {quarters.map((q) => {
                  const pct =
                    q.totalIndicators > 0
                      ? Math.round((q.filledIndicators / q.totalIndicators) * 100)
                      : 0;
                  const isRunning = q.status === 'berjalan';
                  const isDone = q.status === 'selesai';

                  return (
                    <div
                      key={q.code}
                      className={`mozaig-surface-hover rounded-2xl p-5 flex flex-col justify-between border border-t-[3px] border-t-[#C9A227] ${
                        isRunning ? 'border-[#0E7A3E]' : 'border-[#D8E1DB]'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-base font-bold font-display text-[#0A5A2E]">
                              {q.label}
                            </p>
                            <p className="text-xs text-[#5A5A5A]">{q.period}</p>
                          </div>
                          <span
                            className={`text-xs font-semibold whitespace-nowrap ${
                              isDone
                                ? 'text-[#1E9E4A]'
                                : isRunning
                                  ? 'text-[#A67800]'
                                  : 'text-[#5A5A5A]'
                            }`}
                          >
                            {quarterStatusLabel(q.status)}
                          </span>
                        </div>

                        <div className="mt-4 space-y-2 text-xs">
                          <div className="flex items-center justify-between text-[#5A5A5A]">
                            <span>Target Capaian</span>
                            <span className="font-mono font-semibold text-[#1A1A1A]">
                              {q.targetPct}%
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-[#5A5A5A]">
                            <span>Batas Waktu</span>
                            <span className="font-mono font-medium text-[#1A1A1A]">
                              {formatDateId(q.deadlineDate)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-[#5A5A5A]">
                            <span>Indikator Terisi</span>
                            <span className="font-mono font-semibold text-[#0A5A2E]">
                              {q.filledIndicators}/{q.totalIndicators} ({pct}%)
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-[#5A5A5A]">
                            <span>Area Mulai Isi</span>
                            <span
                              className={`font-mono font-semibold ${
                                q.unfilledAreas.length > 0
                                  ? 'text-[#D32F2F]'
                                  : 'text-[#1E9E4A]'
                              }`}
                            >
                              {q.filledAreas}/6 area
                            </span>
                          </div>
                        </div>

                        <div className="mt-3 h-2 w-full bg-[#EDF2EE] rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              pct === 100
                                ? 'bg-[#1E9E4A]'
                                : q.unfilledAreas.length > 0
                                  ? 'bg-[#E8A800]'
                                  : 'bg-[#0E7A3E]'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>

                      <div className="mt-5 pt-3 border-t border-[#E5ECE7] flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => openReminderModal(q)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0E7A3E] hover:bg-[#0A5A2E] text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
                        >
                          <BellPlus className="w-3.5 h-3.5" aria-hidden="true" />
                          Set Reminder
                        </button>
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingQuarter(q);
                              setQStatus(q.status);
                              setQDeadline(q.deadlineDate);
                            }}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E7A3E] hover:text-[#0A5A2E] whitespace-nowrap cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                            Ubah
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Kalender Tahapan Monev ZI Itjen (7 stages) */}
          <section className="mozaig-surface border border-[#CFE0D6] rounded-2xl overflow-hidden">
            <div className="px-5 py-4 sm:px-6 border-b border-[#E5ECE7]">
              <h2 className="text-base sm:text-lg font-bold text-[#1A1A1A]">
                Kalender Tahapan Monev ZI (Kalender Kerja Itjen)
              </h2>
              <p className="text-xs text-[#5A5A5A] mt-0.5">
                7 tahapan resmi pemantauan dan evaluasi Zona Integritas beserta tanggal, penanggung
                jawab, dan status pelaksanaan.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[720px]">
                <thead>
                  <tr className="bg-[#0A5A2E] text-white border-b-2 border-[#C9A227] text-xs font-semibold">
                    <th className="py-3.5 px-5 w-14">No.</th>
                    <th className="py-3.5 px-4">Tahapan Monev</th>
                    <th className="py-3.5 px-4">TW</th>
                    <th className="py-3.5 px-4">Tanggal</th>
                    <th className="py-3.5 px-4">Penanggung Jawab</th>
                    <th className="py-3.5 px-4">Status</th>
                    {isAdmin && <th className="py-3.5 px-5 text-right">Aksi</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5ECE7] text-sm tabular-nums">
                  {milestones.map((m) => (
                    <tr key={m.id} className="hover:bg-[#F1F8F4]/70">
                      <td className="py-3.5 px-5 font-mono text-xs font-bold text-[#0A5A2E]">
                        {String(m.stageOrder).padStart(2, '0')}
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-[#1A1A1A]">{m.title}</p>
                        <p className="text-xs text-[#5A5A5A] mt-0.5 leading-snug">
                          {m.description}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-[#1A1A1A] whitespace-nowrap">
                        {m.quarterCode.replace('TW', 'TW ')}
                      </td>
                      <td className="py-3.5 px-4 text-xs font-semibold text-[#0A5A2E] whitespace-nowrap">
                        {m.scheduleDate}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#1A1A1A]">{m.pic}</td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {m.status === 'selesai' ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E9E4A]">
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            Selesai
                          </span>
                        ) : m.status === 'berjalan' ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A67800]">
                            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                            Berjalan
                          </span>
                        ) : (
                          <span className="text-xs font-medium text-[#5A5A5A]">Belum Mulai</span>
                        )}
                      </td>
                      {isAdmin && (
                        <td className="py-3.5 px-5 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingMilestone(m);
                              setMDate(m.scheduleDate);
                              setMPic(m.pic);
                              setMStatus(m.status);
                              setMQuarter(m.quarterCode);
                            }}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E7A3E] hover:text-[#0A5A2E] whitespace-nowrap cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                            Ubah
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Saved Reminders with Copyable Text */}
          <section className="mozaig-surface border border-[#CFE0D6] rounded-2xl overflow-hidden">
            <div className="px-5 py-4 sm:px-6 border-b border-[#E5ECE7] flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-[#1A1A1A]">
                  Daftar Teks Pengingat Tersimpan
                </h2>
                <p className="text-xs text-[#5A5A5A] mt-0.5">
                  Salin teks pengingat resmi untuk dikirim ke grup koordinasi internal Tim ZI.
                </p>
              </div>
              <span className="text-xs font-mono font-semibold text-[#0A5A2E] tabular-nums">
                {reminders.length} pengingat
              </span>
            </div>

            {reminders.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#5A5A5A]">
                Belum ada pengingat tersimpan. Klik tombol <strong>Set Reminder</strong> pada kartu
                triwulan di atas untuk membuat teks pengingat baru.
              </div>
            ) : (
              <div className="divide-y divide-[#E5ECE7]">
                {reminders.map((rem) => {
                  const key = `rem-${rem.id}`;
                  const isCopied = copiedId === key;
                  return (
                    <div key={rem.id} className="p-5 sm:px-6 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#5A5A5A]">
                          <span className="font-mono font-bold text-[#0A5A2E]">
                            {rem.quarterCode.replace('TW', 'TW ')}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-[#1A1A1A]">{rem.targetArea}</span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Calendar className="w-3 h-3 text-[#0E7A3E]" aria-hidden="true" />
                            Jadwal {formatDateId(rem.remindDate)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>Oleh {rem.createdBy}</span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => void handleCopyText(key, rem.messageText)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#0E7A3E] hover:bg-[#F1F8F4] text-xs font-semibold text-[#0E7A3E] whitespace-nowrap cursor-pointer"
                          >
                            {isCopied ? (
                              <>
                                <Check
                                  className="w-3.5 h-3.5 text-[#1E9E4A]"
                                  aria-hidden="true"
                                />
                                <span className="text-[#1E9E4A]">Teks Tersalin</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Salin Teks</span>
                              </>
                            )}
                          </button>
                          {isAdmin && (
                            <button
                              type="button"
                              onClick={() => void handleDeleteReminder(rem.id)}
                              aria-label="Hapus pengingat"
                              className="p-1.5 rounded-lg text-[#5A5A5A] hover:text-[#D32F2F] hover:bg-[#FDF2F2] cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                      <pre className="whitespace-pre-wrap font-sans text-xs sm:text-[13px] text-[#1A1A1A] bg-[#F3F6F4] border border-[#D8E1DB] rounded-lg p-3.5 leading-relaxed">
                        {rem.messageText}
                      </pre>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}

      {/* Set Reminder Modal */}
      {reminderQuarter && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="w-full max-w-xl bg-white border border-[#D8E1DB] border-t-4 border-t-[#C9A227] rounded-xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-5 py-4 border-b border-[#E5ECE7] flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-[#1A1A1A]">
                  Set Reminder — {reminderQuarter.label} ({reminderQuarter.period})
                </h3>
                <p className="text-xs text-[#5A5A5A]">
                  Simpan jadwal pengingat dan salin teks pesan untuk dikirim ke koordinator.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReminderQuarter(null)}
                aria-label="Tutup"
                className="p-1.5 rounded-lg text-[#5A5A5A] hover:bg-[#F3F6F4] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveReminder} className="p-5 space-y-4 overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="rem-target"
                    className="block text-xs font-semibold text-[#1A1A1A] mb-1.5"
                  >
                    Sasaran Area
                  </label>
                  <input
                    id="rem-target"
                    type="text"
                    required
                    maxLength={140}
                    value={targetArea}
                    onChange={(e) => setTargetArea(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-[#C6D4CB] text-sm focus:outline-none focus:border-[#0E7A3E]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="rem-date"
                    className="block text-xs font-semibold text-[#1A1A1A] mb-1.5"
                  >
                    Tanggal Pengingat
                  </label>
                  <input
                    id="rem-date"
                    type="date"
                    required
                    value={remindDate}
                    onChange={(e) => setRemindDate(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-[#C6D4CB] text-sm font-mono focus:outline-none focus:border-[#0E7A3E]"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="rem-text" className="text-xs font-semibold text-[#1A1A1A]">
                    Teks Pengingat (Bisa Disalin &amp; Diedit)
                  </label>
                  <button
                    type="button"
                    onClick={() => void handleCopyText('modal-draft', messageText)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E7A3E] hover:text-[#0A5A2E] cursor-pointer"
                  >
                    {copiedId === 'modal-draft' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#1E9E4A]" aria-hidden="true" />
                        <span className="text-[#1E9E4A]">Tersalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Salin Teks</span>
                      </>
                    )}
                  </button>
                </div>
                <textarea
                  id="rem-text"
                  rows={8}
                  required
                  maxLength={2500}
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#C6D4CB] text-sm leading-relaxed focus:outline-none focus:border-[#0E7A3E]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E5ECE7]">
                <button
                  type="button"
                  onClick={() => setReminderQuarter(null)}
                  className="px-4 py-2 rounded-lg bg-white border border-[#0E7A3E] text-xs font-semibold text-[#0E7A3E] hover:bg-[#F1F8F4] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingReminder}
                  className="px-4 py-2 rounded-lg bg-[#0E7A3E] hover:bg-[#0A5A2E] text-white text-xs font-semibold cursor-pointer"
                >
                  {savingReminder ? 'Menyimpan...' : 'Simpan Pengingat'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Quarter Modal (Admin) */}
      {editingQuarter && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="w-full max-w-md bg-white border border-[#D8E1DB] border-t-4 border-t-[#C9A227] rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E5ECE7] flex items-center justify-between">
              <h3 className="text-base font-bold text-[#1A1A1A]">
                Ubah Jadwal {editingQuarter.label}
              </h3>
              <button
                type="button"
                onClick={() => setEditingQuarter(null)}
                aria-label="Tutup"
                className="p-1.5 rounded-lg text-[#5A5A5A] hover:bg-[#F3F6F4] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveQuarter} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#1A1A1A] mb-1.5">
                  Status Triwulan
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['belum_mulai', 'berjalan', 'selesai'] as QuarterStatus[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setQStatus(st)}
                      className={`py-2 rounded-lg text-xs font-semibold border cursor-pointer ${
                        qStatus === st
                          ? 'bg-[#0E7A3E] text-white border-[#0E7A3E]'
                          : 'bg-white text-[#1A1A1A] border-[#C6D4CB]'
                      }`}
                    >
                      {quarterStatusLabel(st)}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label
                  htmlFor="q-deadline"
                  className="block text-xs font-semibold text-[#1A1A1A] mb-1.5"
                >
                  Tanggal Batas Waktu (Deadline)
                </label>
                <input
                  id="q-deadline"
                  type="date"
                  required
                  value={qDeadline}
                  onChange={(e) => setQDeadline(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-[#C6D4CB] text-sm font-mono focus:outline-none focus:border-[#0E7A3E]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingQuarter(null)}
                  className="px-4 py-2 rounded-lg bg-white border border-[#0E7A3E] text-xs font-semibold text-[#0E7A3E] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingQuarter}
                  className="px-4 py-2 rounded-lg bg-[#0E7A3E] hover:bg-[#0A5A2E] text-white text-xs font-semibold cursor-pointer"
                >
                  {savingQuarter ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Milestone Modal (Admin) */}
      {editingMilestone && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="w-full max-w-md bg-white border border-[#D8E1DB] border-t-4 border-t-[#C9A227] rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E5ECE7] flex items-center justify-between">
              <h3 className="text-base font-bold text-[#1A1A1A]">
                Ubah Tahapan {editingMilestone.stageOrder}
              </h3>
              <button
                type="button"
                onClick={() => setEditingMilestone(null)}
                aria-label="Tutup"
                className="p-1.5 rounded-lg text-[#5A5A5A] hover:bg-[#F3F6F4] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveMilestone} className="p-5 space-y-4">
              <p className="text-xs font-semibold text-[#0A5A2E]">{editingMilestone.title}</p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="m-quarter"
                    className="block text-xs font-semibold text-[#1A1A1A] mb-1.5"
                  >
                    Triwulan
                  </label>
                  <select
                    id="m-quarter"
                    value={mQuarter}
                    onChange={(e) => setMQuarter(e.target.value as QuarterCode)}
                    className="w-full h-10 px-3 rounded-lg border border-[#C6D4CB] text-sm bg-white focus:outline-none focus:border-[#0E7A3E]"
                  >
                    <option value="TW1">TW I</option>
                    <option value="TW2">TW II</option>
                    <option value="TW3">TW III</option>
                    <option value="TW4">TW IV</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="m-date"
                    className="block text-xs font-semibold text-[#1A1A1A] mb-1.5"
                  >
                    Tanggal
                  </label>
                  <input
                    id="m-date"
                    type="text"
                    required
                    maxLength={60}
                    value={mDate}
                    onChange={(e) => setMDate(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-[#C6D4CB] text-sm focus:outline-none focus:border-[#0E7A3E]"
                  />
                </div>
              </div>
              <div>
                <label
                  htmlFor="m-pic"
                  className="block text-xs font-semibold text-[#1A1A1A] mb-1.5"
                >
                  Penanggung Jawab
                </label>
                <input
                  id="m-pic"
                  type="text"
                  required
                  maxLength={120}
                  value={mPic}
                  onChange={(e) => setMPic(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-[#C6D4CB] text-sm focus:outline-none focus:border-[#0E7A3E]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1A1A1A] mb-1.5">
                  Status Pelaksanaan
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['belum_mulai', 'berjalan', 'selesai'] as QuarterStatus[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setMStatus(st)}
                      className={`py-2 rounded-lg text-xs font-semibold border cursor-pointer ${
                        mStatus === st
                          ? 'bg-[#0E7A3E] text-white border-[#0E7A3E]'
                          : 'bg-white text-[#1A1A1A] border-[#C6D4CB]'
                      }`}
                    >
                      {quarterStatusLabel(st)}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingMilestone(null)}
                  className="px-4 py-2 rounded-lg bg-white border border-[#0E7A3E] text-xs font-semibold text-[#0E7A3E] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingMilestone}
                  className="px-4 py-2 rounded-lg bg-[#0E7A3E] hover:bg-[#0A5A2E] text-white text-xs font-semibold cursor-pointer"
                >
                  {savingMilestone ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
