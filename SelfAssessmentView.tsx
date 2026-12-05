import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  RotateCcw,
  Save,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { ApiError, mozaigApi } from '../lib/api';
import {
  formatDateTimeId,
  formatNumberId,
  formatPct,
  validationStatusLabel,
} from '../lib/format';
import type {
  AreaCode,
  AreaDefinition,
  AreaSummaryMetric,
  DashboardPayload,
  IndicatorStatus,
  IndicatorWithAssessment,
  QuarterCode,
  SessionUser,
  ValidationStatus,
} from '../types/mozaig';

const QUARTERS: Array<{ code: QuarterCode; label: string; period: string }> = [
  { code: 'TW1', label: 'TW I', period: 'Jan–Mar' },
  { code: 'TW2', label: 'TW II', period: 'Apr–Jun' },
  { code: 'TW3', label: 'TW III', period: 'Jul–Sep' },
  { code: 'TW4', label: 'TW IV', period: 'Okt–Des' },
];

const GRADE_OPTIONS: Array<{ grade: 'A' | 'B' | 'C' | 'D'; score: number; label: string }> = [
  { grade: 'A', score: 100, label: 'A (100)' },
  { grade: 'B', score: 75, label: 'B (75)' },
  { grade: 'C', score: 50, label: 'C (50)' },
  { grade: 'D', score: 25, label: 'D (25)' },
];

const STATUS_OPTIONS: Array<{ value: IndicatorStatus; label: string }> = [
  { value: 'ya', label: 'Ya' },
  { value: 'proses', label: 'Proses' },
  { value: 'belum', label: 'Belum' },
  { value: 'tidak_berlaku', label: 'Tidak Berlaku' },
];

type FilterMode = 'semua' | 'belum_diisi' | 'menunggu' | 'tervalidasi' | 'revisi';

interface DraftState {
  status: IndicatorStatus;
  score: number;
  reformScore: number;
  evidenceNote: string;
  followUpNote: string;
  dirty: boolean;
}

interface ValidationDraft {
  validationStatus: ValidationStatus;
  validatorNote: string;
}

interface SelfAssessmentViewProps {
  user: SessionUser;
  selectedAreaCode: AreaCode;
  onSelectAreaCode: (code: AreaCode) => void;
  quarterCode: QuarterCode;
  onChangeQuarterCode: (q: QuarterCode) => void;
  onUnauthorized: () => void;
}

function scoreToGradeLetter(score: number): 'A' | 'B' | 'C' | 'D' {
  if (score >= 88) return 'A';
  if (score >= 63) return 'B';
  if (score >= 38) return 'C';
  return 'D';
}

export function SelfAssessmentView({
  user,
  selectedAreaCode,
  onSelectAreaCode,
  quarterCode,
  onChangeQuarterCode,
  onUnauthorized,
}: SelfAssessmentViewProps) {
  const isAdmin = user.role === 'ketua_tim';
  // Enforce coordinator is ALWAYS locked to their own area — never falls back to Area I
  const effectiveAreaCode: AreaCode = isAdmin
    ? selectedAreaCode
    : (user.areaCode as AreaCode);

  const [area, setArea] = useState<AreaDefinition | null>(null);
  const [summary, setSummary] = useState<AreaSummaryMetric | null>(null);
  const [overallTotals, setOverallTotals] = useState<DashboardPayload['totals'] | null>(null);
  const [allAreaBadges, setAllAreaBadges] = useState<AreaSummaryMetric[]>([]);
  const [indicators, setIndicators] = useState<IndicatorWithAssessment[]>([]);
  const [drafts, setDrafts] = useState<Record<string, DraftState>>({});
  const [valDrafts, setValDrafts] = useState<Record<string, ValidationDraft>>({});

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savingAll, setSavingAll] = useState(false);
  const [savedToast, setSavedToast] = useState<Record<string, string>>({});
  const [validatingId, setValidatingId] = useState<string | null>(null);
  const [globalNotice, setGlobalNotice] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<FilterMode>('semua');

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const [areaRes, dashRes] = await Promise.all([
        mozaigApi.getAreaAssessments(effectiveAreaCode, quarterCode),
        isAdmin ? mozaigApi.getDashboard(quarterCode) : Promise.resolve(null),
      ]);

      setArea(areaRes.area);
      setSummary(areaRes.summary);
      setOverallTotals(areaRes.overallTotals);
      setIndicators(areaRes.indicators);
      if (dashRes) {
        setAllAreaBadges(dashRes.areas);
      }

      const nextDrafts: Record<string, DraftState> = {};
      const nextValDrafts: Record<string, ValidationDraft> = {};
      for (const ind of areaRes.indicators) {
        nextDrafts[ind.id] = {
          status: ind.assessment.status ?? 'proses',
          score: ind.assessment.isFilled ? ind.assessment.score : 0,
          reformScore: ind.assessment.isFilled ? ind.assessment.reformScore : 0,
          evidenceNote: ind.assessment.evidenceNote,
          followUpNote: ind.assessment.followUpNote,
          dirty: false,
        };
        nextValDrafts[ind.id] = {
          validationStatus: ind.assessment.validationStatus,
          validatorNote: ind.assessment.validatorNote,
        };
      }
      setDrafts(nextDrafts);
      setValDrafts(nextValDrafts);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onUnauthorized();
        return;
      }
      setErrorMsg(err instanceof Error ? err.message : 'Gagal memuat data indikator.');
    } finally {
      setLoading(false);
    }
  }, [effectiveAreaCode, quarterCode, isAdmin, onUnauthorized]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const updateDraft = (id: string, patch: Partial<DraftState>) => {
    setDrafts((prev) => {
      const cur = prev[id];
      if (!cur) return prev;
      return {
        ...prev,
        [id]: { ...cur, ...patch, dirty: true },
      };
    });
  };

  const handleStatusChange = (id: string, nextStatus: IndicatorStatus) => {
    const cur = drafts[id];
    if (!cur) return;
    let nextScore = cur.score;
    let nextReform = cur.reformScore;
    if (nextStatus === 'ya' && cur.score === 0) {
      nextScore = 85;
      nextReform = 80;
    } else if (nextStatus === 'proses' && cur.score === 0) {
      nextScore = 50;
      nextReform = 45;
    } else if (nextStatus === 'belum') {
      nextScore = Math.min(cur.score, 25);
      nextReform = Math.min(cur.reformScore, 25);
    } else if (nextStatus === 'tidak_berlaku') {
      nextScore = 0;
      nextReform = 0;
    }
    updateDraft(id, { status: nextStatus, score: nextScore, reformScore: nextReform });
  };

  const handleSaveSingle = async (ind: IndicatorWithAssessment) => {
    const d = drafts[ind.id];
    if (!d) return;
    setSavingId(ind.id);
    setErrorMsg(null);
    try {
      await mozaigApi.saveAssessment({
        indicatorId: ind.id,
        quarterCode,
        status: d.status,
        score: d.score,
        reformScore: d.reformScore,
        evidenceNote: d.evidenceNote,
        followUpNote: d.followUpNote,
      });
      await loadData();
      setSavedToast((prev) => ({ ...prev, [ind.id]: 'Tersimpan ke database' }));
      setTimeout(() => {
        setSavedToast((prev) => {
          const copy = { ...prev };
          delete copy[ind.id];
          return copy;
        });
      }, 2800);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onUnauthorized();
        return;
      }
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menyimpan indikator.');
    } finally {
      setSavingId(null);
    }
  };

  const dirtyIds = useMemo(
    () => Object.entries(drafts).filter(([, d]) => d.dirty).map(([id]) => id),
    [drafts]
  );

  const handleSaveAllDirty = async () => {
    if (dirtyIds.length === 0) return;
    setSavingAll(true);
    setErrorMsg(null);
    try {
      const items = dirtyIds.map((id) => {
        const d = drafts[id];
        return {
          indicatorId: id,
          quarterCode,
          status: d.status,
          score: d.score,
          reformScore: d.reformScore,
          evidenceNote: d.evidenceNote,
          followUpNote: d.followUpNote,
        };
      });
      await mozaigApi.saveAssessmentsBatch(items);
      await loadData();
      setGlobalNotice(`${items.length} indikator berhasil disimpan ke database.`);
      setTimeout(() => setGlobalNotice(null), 3500);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onUnauthorized();
        return;
      }
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menyimpan perubahan massal.');
    } finally {
      setSavingAll(false);
    }
  };

  const handleValidate = async (ind: IndicatorWithAssessment) => {
    if (!isAdmin || !ind.assessment.id) return;
    const vd = valDrafts[ind.id];
    if (!vd) return;
    setValidatingId(ind.id);
    setErrorMsg(null);
    try {
      await mozaigApi.validateAssessment(ind.assessment.id, {
        validationStatus: vd.validationStatus,
        validatorNote: vd.validatorNote,
      });
      await loadData();
      setSavedToast((prev) => ({
        ...prev,
        [ind.id]: `Validasi diperbarui: ${validationStatusLabel(vd.validationStatus)}`,
      }));
      setTimeout(() => {
        setSavedToast((prev) => {
          const copy = { ...prev };
          delete copy[ind.id];
          return copy;
        });
      }, 3000);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onUnauthorized();
        return;
      }
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menyimpan validasi.');
    } finally {
      setValidatingId(null);
    }
  };

  const filteredIndicators = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return indicators.filter((ind) => {
      if (filterMode === 'belum_diisi' && ind.assessment.isFilled) return false;
      if (
        filterMode === 'menunggu' &&
        (!ind.assessment.isFilled || ind.assessment.validationStatus !== 'menunggu')
      ) {
        return false;
      }
      if (
        filterMode === 'tervalidasi' &&
        (!ind.assessment.isFilled || ind.assessment.validationStatus !== 'tervalidasi')
      ) {
        return false;
      }
      if (
        filterMode === 'revisi' &&
        (!ind.assessment.isFilled || ind.assessment.validationStatus !== 'revisi')
      ) {
        return false;
      }
      if (!q) return true;
      return (
        ind.title.toLowerCase().includes(q) ||
        ind.criteria.toLowerCase().includes(q) ||
        ind.id.toLowerCase().includes(q) ||
        (drafts[ind.id]?.evidenceNote.toLowerCase().includes(q) ?? false)
      );
    });
  }, [indicators, filterMode, searchQuery, drafts]);

  const currentQuarterMeta = QUARTERS.find((q) => q.code === quarterCode) ?? QUARTERS[3];

  return (
    <div className="space-y-4">
      {/* Header Row + Quarter Selector */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#0E7A3E]">
            Self-Assessment Tim ZI · Pencatatan Bukti Berbasis Teks (Tanpa Upload File)
          </p>
          <h1 className="mt-1 text-2xl sm:text-[28px] font-bold text-[#1A1A1A] tracking-tight text-balance">
            {area ? `Area ${area.roman} — ${area.name}` : 'Memuat Formulir Area...'}
          </h1>
          {area && (
            <p className="mt-1 text-sm text-[#5A5A5A] max-w-3xl">{area.description}</p>
          )}
        </div>

        {/* Quarter Segmented Control */}
        <div
          className="inline-flex items-center p-1 bg-[#E5ECE7] border border-[#D8E1DB] rounded-lg self-start md:self-auto shrink-0"
          role="group"
          aria-label="Pilih Triwulan Pengisian"
        >
          {QUARTERS.map((q) => (
            <button
              key={q.code}
              type="button"
              onClick={() => onChangeQuarterCode(q.code)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                quarterCode === q.code
                  ? 'bg-[#0E7A3E] text-white'
                  : 'text-[#1A1A1A] hover:text-[#0A5A2E]'
              }`}
            >
              {q.label}
            </button>
          ))}
        </div>
      </div>

      {/* Ketua Tim Area Switcher (Coordinators NEVER see or access other areas) */}
      {isAdmin && allAreaBadges.length > 0 && (
        <div className="mozaig-surface border border-[#CFE0D6] rounded-2xl p-2 overflow-x-auto">
          <div className="flex items-center gap-1.5 min-w-max">
            {allAreaBadges.map((a) => {
              const active = a.code === effectiveAreaCode;
              const isZero = a.filledCount === 0;
              return (
                <button
                  key={a.code}
                  type="button"
                  onClick={() => onSelectAreaCode(a.code)}
                  className={`px-3.5 py-2.5 rounded-lg text-left transition-colors cursor-pointer whitespace-nowrap border ${
                    active
                      ? 'bg-[#0A5A2E] text-white border-[#C9A227]'
                      : isZero
                        ? 'bg-[#FDF2F2] text-[#D32F2F] border-[#D32F2F]/40 hover:bg-red-50'
                        : 'bg-transparent text-[#1A1A1A] border-transparent hover:bg-[#F1F8F4]'
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    <span>Area {a.roman}</span>
                    <span
                      className={`font-mono tabular-nums ${
                        active
                          ? 'text-[#F4E3A1]'
                          : isZero
                            ? 'text-[#D32F2F]'
                            : 'text-[#5A5A5A]'
                      }`}
                    >
                      {a.filledCount}/{a.totalIndicators}
                    </span>
                  </div>
                  <p
                    className={`text-[11px] mt-0.5 ${
                      active ? 'text-[#E6F3EB]' : isZero ? 'text-[#D32F2F]' : 'text-[#5A5A5A]'
                    }`}
                  >
                    {a.shortName}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Alerts */}
      {errorMsg && (
        <div
          role="alert"
          className="rounded-lg bg-[#FDF2F2] border border-[#D32F2F]/45 text-[#D32F2F] px-4 py-3 text-sm font-medium flex items-center gap-2.5"
        >
          <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      {globalNotice && (
        <div
          role="status"
          className="rounded-lg bg-[#F1F8F4] border border-[#1E9E4A]/45 text-[#0A5A2E] px-4 py-3 text-sm font-medium flex items-center gap-2.5"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0 text-[#1E9E4A]" aria-hidden="true" />
          <span>{globalNotice}</span>
        </div>
      )}

      {/* Live Area & Overall LKE Score Strip */}
      {summary && overallTotals && (
        <section
          aria-label="Ringkasan nilai area"
          className="mozaig-surface border border-[#CFE0D6] border-t-[3px] border-t-[#C9A227] rounded-2xl overflow-hidden"
        >
          <div className="grid grid-cols-2 lg:grid-cols-6 divide-y lg:divide-y-0 lg:divide-x divide-[#E5ECE7] tabular-nums">
            <div className="p-4 sm:p-5">
              <p className="text-xs text-[#5A5A5A]">
                Terisi ({currentQuarterMeta.label})
              </p>
              <p className="mt-1 text-xl sm:text-2xl font-mono font-bold text-[#0A5A2E]">
                {summary.filledCount}/{summary.totalIndicators}
              </p>
              <p
                className={`mt-0.5 text-xs font-semibold ${
                  summary.completenessStatus === 'sudah_lengkap'
                    ? 'text-[#1E9E4A]'
                    : summary.completenessStatus === 'belum_ada'
                      ? 'text-[#D32F2F]'
                      : 'text-[#A67800]'
                }`}
              >
                {summary.completenessStatus === 'belum_ada'
                  ? 'Belum Mengisi'
                  : summary.completenessLabel}
              </p>
            </div>

            <div className="p-4 sm:p-5">
              <p className="text-xs text-[#5A5A5A]">% Pemenuhan Area</p>
              <p className="mt-1 text-xl sm:text-2xl font-mono font-bold text-[#0A5A2E]">
                {formatPct(summary.pemenuhanPct)}
              </p>
              <p className="mt-0.5 text-xs text-[#5A5A5A]">Dari Self-Assessment</p>
            </div>

            <div className="p-4 sm:p-5">
              <p className="text-xs text-[#5A5A5A]">% Reform Area</p>
              <p className="mt-1 text-xl sm:text-2xl font-mono font-bold text-[#85660C]">
                {formatPct(summary.reformPct)}
              </p>
              <p className="mt-0.5 text-xs text-[#5A5A5A]">Perubahan dirasakan</p>
            </div>

            <div className="p-4 sm:p-5">
              <p className="text-xs text-[#5A5A5A]">Bobot Pengungkit</p>
              <p className="mt-1 text-xl sm:text-2xl font-mono font-bold text-[#0A5A2E]">
                {formatNumberId(summary.scorePengungkit)}
                <span className="text-xs font-normal text-[#5A5A5A]">
                  {' '}
                  / {formatNumberId(summary.weightPengungkit, 1)}
                </span>
              </p>
              <p className="mt-0.5 text-xs text-[#5A5A5A]">
                Instansi {formatNumberId(overallTotals.nilaiPengungkit)}/60
              </p>
            </div>

            <div className="p-4 sm:p-5">
              <p className="text-xs text-[#5A5A5A]">Bobot Reform</p>
              <p className="mt-1 text-xl sm:text-2xl font-mono font-bold text-[#85660C]">
                {formatNumberId(summary.scoreReform)}
                <span className="text-xs font-normal text-[#5A5A5A]">
                  {' '}
                  / {formatNumberId(summary.weightReform, 1)}
                </span>
              </p>
              <p className="mt-0.5 text-xs text-[#5A5A5A]">
                Instansi {formatNumberId(overallTotals.nilaiReform)}/30
              </p>
            </div>

            <div className="p-4 sm:p-5 bg-[#F1F8F4]">
              <p className="text-xs text-[#0A5A2E] font-medium">Total LKE Instansi</p>
              <p className="mt-1 text-xl sm:text-2xl font-mono font-bold text-[#0A5A2E]">
                {formatNumberId(overallTotals.nilaiTotal)}
                <span className="text-xs font-normal text-[#5A5A5A]"> / 100</span>
              </p>
              <p className="mt-0.5 text-xs text-[#5A5A5A]">
                Hasil {formatNumberId(overallTotals.nilaiHasil)}/10 · {summary.validatedCount}{' '}
                tervalidasi
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Unfilled Area 0% Urgent Prompt */}
      {!loading && summary && summary.filledCount === 0 && (
        <div className="rounded-xl bg-[#FDF2F2] border border-[#D32F2F]/50 px-5 py-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-[#D32F2F] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-sm text-[#7F1D1D]">
            <p className="font-bold text-[#D32F2F]">
              Area {summary.roman} pada {currentQuarterMeta.label} masih 0% — Belum Mengisi
            </p>
            <p className="text-xs mt-0.5">
              Silakan lengkapi status, nilai pemenuhan, nilai reform, catatan bukti (teks), dan
              tindak lanjut pada {summary.totalIndicators} indikator di bawah ini lalu klik simpan.
            </p>
          </div>
        </div>
      )}

      {/* Filter & Batch Save Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search
              className="w-4 h-4 text-[#5A5A5A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari indikator atau catatan bukti..."
              className="w-full h-10 pl-9 pr-3 rounded-lg border border-[#C6D4CB] bg-white text-sm text-[#1A1A1A] placeholder:text-slate-400 focus:outline-none focus:border-[#0E7A3E]"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#E5ECE7] border border-[#D8E1DB] rounded-lg overflow-x-auto max-w-full">
            {(
              [
                ['semua', 'Semua'],
                ['belum_diisi', 'Belum Diisi'],
                ['menunggu', 'Menunggu'],
                ['tervalidasi', 'Tervalidasi'],
                ['revisi', 'Revisi'],
              ] as Array<[FilterMode, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilterMode(key)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                  filterMode === key
                    ? 'bg-white text-[#0A5A2E]'
                    : 'text-[#5A5A5A] hover:text-[#1A1A1A]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {dirtyIds.length > 0 && (
          <button
            type="button"
            onClick={handleSaveAllDirty}
            disabled={savingAll}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#0E7A3E] hover:bg-[#0A5A2E] disabled:opacity-60 text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {savingAll
                ? 'Menyimpan...'
                : `Simpan Semua Perubahan (${dirtyIds.length})`}
            </span>
          </button>
        )}
      </div>

      {/* Indicators List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="bg-white border border-[#D8E1DB] rounded-xl p-6 h-56 animate-pulse"
            >
              <div className="h-4 w-32 bg-[#DCE6E0] rounded" />
              <div className="h-5 w-3/4 bg-[#DCE6E0] rounded mt-3" />
              <div className="h-3 w-1/2 bg-[#EDF2EE] rounded mt-2" />
            </div>
          ))}
        </div>
      ) : filteredIndicators.length === 0 ? (
        <div className="bg-white border border-[#D8E1DB] rounded-xl p-10 text-center">
          <p className="text-sm font-semibold text-[#1A1A1A]">
            Tidak ada indikator yang cocok dengan filter saat ini.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setFilterMode('semua');
            }}
            className="mt-3 text-xs font-semibold text-[#0E7A3E] hover:underline cursor-pointer"
          >
            Tampilkan semua indikator Area {area?.roman}
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredIndicators.map((ind) => {
            const d = drafts[ind.id];
            const vd = valDrafts[ind.id];
            if (!d || !vd) return null;

            const isNA = d.status === 'tidak_berlaku';
            const isFilled = ind.assessment.isFilled;
            const valStatus = ind.assessment.validationStatus;
            const toast = savedToast[ind.id];

            return (
              <article
                key={ind.id}
                className="mozaig-surface border border-[#CFE0D6] border-t-[3px] border-t-[#C9A227] rounded-2xl overflow-hidden"
              >
                {/* Indicator Header */}
                <div className="px-5 py-4 sm:px-6 sm:py-5 border-b border-[#E5ECE7] flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#5A5A5A]">
                      <span className="font-mono font-bold text-[#0A5A2E]">{ind.id}</span>
                      <span aria-hidden="true">·</span>
                      <span>Indikator {ind.numberInArea}</span>
                      <span aria-hidden="true">·</span>
                      <span>{ind.bestPracticeRef}</span>
                      {d.dirty && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#A67800] font-semibold">
                            Perubahan belum disimpan
                          </span>
                        </>
                      )}
                    </div>
                    <h2 className="mt-1.5 text-base sm:text-[17px] font-bold text-[#1A1A1A] leading-snug">
                      {ind.numberInArea}. {ind.title}
                    </h2>
                    <p className="mt-1 text-xs sm:text-[13px] text-[#5A5A5A] leading-relaxed">
                      {ind.criteria}
                    </p>
                  </div>

                  {/* Clean unboxed validation status readout */}
                  <div className="shrink-0 sm:text-right">
                    {!isFilled ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D32F2F] whitespace-nowrap">
                        <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                        Belum Diisi
                      </span>
                    ) : valStatus === 'tervalidasi' ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E9E4A] whitespace-nowrap">
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        Tervalidasi
                      </span>
                    ) : valStatus === 'revisi' ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D32F2F] whitespace-nowrap">
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        Perlu Revisi
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A67800] whitespace-nowrap">
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        Menunggu Validasi
                      </span>
                    )}
                    {isFilled && ind.assessment.updatedAt && (
                      <p className="text-[11px] text-[#5A5A5A] mt-0.5 tabular-nums">
                        Diperbarui {formatDateTimeId(ind.assessment.updatedAt)}
                      </p>
                    )}
                  </div>
                </div>

                {/* Revision Note Banner for Coordinator */}
                {isFilled && ind.assessment.validatorNote && !isAdmin && (
                  <div
                    className={`px-5 py-3 sm:px-6 border-b text-xs leading-relaxed ${
                      valStatus === 'revisi'
                        ? 'bg-[#FDF2F2] border-[#D32F2F]/35 text-[#7F1D1D]'
                        : 'bg-[#F1F8F4] border-[#1E9E4A]/35 text-[#0A5A2E]'
                    }`}
                  >
                    <span className="font-semibold">
                      Catatan Ketua Tim ({ind.assessment.validatedBy ?? 'Admin'}):{' '}
                    </span>
                    {ind.assessment.validatorNote}
                  </div>
                )}

                {/* Form Body */}
                <div className="p-5 sm:p-6 space-y-5">
                  {/* Status Selector */}
                  <div>
                    <p className="text-xs font-semibold text-[#1A1A1A] mb-2">
                      Status Pemenuhan Indikator
                    </p>
                    <div className="grid grid-cols-2 sm:inline-flex items-center gap-1 p-1 bg-[#F3F6F4] rounded-lg border border-[#D8E1DB]">
                      {STATUS_OPTIONS.map((opt) => {
                        const active = d.status === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => handleStatusChange(ind.id, opt.value)}
                            className={`px-4 py-2.5 sm:py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                              active
                                ? opt.value === 'ya'
                                  ? 'bg-[#1E9E4A] text-white'
                                  : opt.value === 'proses'
                                    ? 'bg-[#E8A800] text-[#1A1A1A]'
                                    : opt.value === 'belum'
                                      ? 'bg-[#D32F2F] text-white'
                                      : 'bg-[#5A5A5A] text-white'
                                : 'text-[#1A1A1A] hover:bg-white'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Two Separated Score Sliders: % Pemenuhan vs % Reform */}
                  {isNA ? (
                    <p className="text-xs text-[#5A5A5A] bg-[#F3F6F4] border border-[#D8E1DB] rounded-lg px-4 py-3">
                      Indikator ditandai <strong className="text-[#1A1A1A]">Tidak Berlaku</strong>{' '}
                      sehingga otomatis dikecualikan dari pembagi perhitungan % Pemenuhan dan %
                      Reform Area {area?.roman}.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-1">
                      {/* Nilai Pemenuhan (Self-Assessment) */}
                      <div className="space-y-2.5">
                        <div className="flex items-baseline justify-between gap-2">
                          <label
                            htmlFor={`score-${ind.id}`}
                            className="text-xs font-semibold text-[#0A5A2E]"
                          >
                            Nilai Pemenuhan (Self-Assessment)
                          </label>
                          <div className="flex items-center gap-2 tabular-nums">
                            <span className="font-mono text-xs font-bold text-[#0A5A2E]">
                              Mutu {scoreToGradeLetter(d.score)}
                            </span>
                            <span className="text-[#C6D4CB]" aria-hidden="true">
                              ·
                            </span>
                            <input
                              type="number"
                              min={0}
                              max={100}
                              step={1}
                              value={d.score}
                              onChange={(e) => {
                                const val = Math.max(
                                  0,
                                  Math.min(100, Number(e.target.value) || 0)
                                );
                                updateDraft(ind.id, { score: val });
                              }}
                              aria-label={`Angka nilai pemenuhan ${ind.id}`}
                              className="w-16 h-9 px-2 rounded-md border border-[#C6D4CB] text-right font-mono text-sm font-bold text-[#0A5A2E] focus:outline-none focus:border-[#0E7A3E]"
                            />
                            <span className="text-xs text-[#5A5A5A]">/100</span>
                          </div>
                        </div>

                        <input
                          id={`score-${ind.id}`}
                          type="range"
                          min={0}
                          max={100}
                          step={1}
                          value={d.score}
                          onChange={(e) =>
                            updateDraft(ind.id, { score: Number(e.target.value) })
                          }
                          className="w-full mozaig-slider bg-[#DCE6E0] accent-[#0E7A3E]"
                        />

                        <div className="flex items-center gap-1.5 flex-wrap">
                          {GRADE_OPTIONS.map((g) => (
                            <button
                              key={g.grade}
                              type="button"
                              onClick={() => updateDraft(ind.id, { score: g.score })}
                              className={`px-2.5 py-1.5 rounded text-[11px] font-mono font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                                d.score === g.score
                                  ? 'bg-[#0E7A3E] text-white border-[#0E7A3E]'
                                  : 'bg-white text-[#1A1A1A] border-[#C6D4CB] hover:border-[#0E7A3E]'
                              }`}
                            >
                              {g.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Nilai Reform (Perubahan yang Dirasakan) */}
                      <div className="space-y-2.5">
                        <div className="flex items-baseline justify-between gap-2">
                          <label
                            htmlFor={`reform-${ind.id}`}
                            className="text-xs font-semibold text-[#85660C]"
                          >
                            Nilai Reform (Perubahan yang Dirasakan)
                          </label>
                          <div className="flex items-center gap-2 tabular-nums">
                            <span className="font-mono text-xs font-bold text-[#85660C]">
                              Mutu {scoreToGradeLetter(d.reformScore)}
                            </span>
                            <span className="text-[#C6D4CB]" aria-hidden="true">
                              ·
                            </span>
                            <input
                              type="number"
                              min={0}
                              max={100}
                              step={1}
                              value={d.reformScore}
                              onChange={(e) => {
                                const val = Math.max(
                                  0,
                                  Math.min(100, Number(e.target.value) || 0)
                                );
                                updateDraft(ind.id, { reformScore: val });
                              }}
                              aria-label={`Angka nilai reform ${ind.id}`}
                              className="w-16 h-9 px-2 rounded-md border border-[#C6D4CB] text-right font-mono text-sm font-bold text-[#85660C] focus:outline-none focus:border-[#C9A227]"
                            />
                            <span className="text-xs text-[#5A5A5A]">/100</span>
                          </div>
                        </div>

                        <input
                          id={`reform-${ind.id}`}
                          type="range"
                          min={0}
                          max={100}
                          step={1}
                          value={d.reformScore}
                          onChange={(e) =>
                            updateDraft(ind.id, { reformScore: Number(e.target.value) })
                          }
                          className="w-full mozaig-slider slider-gold bg-[#F3E7C2]"
                        />

                        <div className="flex items-center gap-1.5 flex-wrap">
                          {GRADE_OPTIONS.map((g) => (
                            <button
                              key={g.grade}
                              type="button"
                              onClick={() => updateDraft(ind.id, { reformScore: g.score })}
                              className={`px-2.5 py-1.5 rounded text-[11px] font-mono font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                                d.reformScore === g.score
                                  ? 'bg-[#C9A227] text-[#1A1A1A] border-[#A88218]'
                                  : 'bg-white text-[#1A1A1A] border-[#C6D4CB] hover:border-[#C9A227]'
                              }`}
                            >
                              {g.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Text Notes: Catatan Bukti (text only, no upload) & Tindak Lanjut */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-1">
                    <div>
                      <label
                        htmlFor={`evidence-${ind.id}`}
                        className="block text-xs font-semibold text-[#1A1A1A] mb-1.5"
                      >
                        Catatan Bukti (teks, bukan upload)
                      </label>
                      <textarea
                        id={`evidence-${ind.id}`}
                        rows={3}
                        maxLength={2000}
                        value={d.evidenceNote}
                        onChange={(e) =>
                          updateDraft(ind.id, { evidenceNote: e.target.value })
                        }
                        placeholder="Tulis nomor SK, berita acara, notulen rapat, atau ringkasan bukti dukung..."
                        className="w-full rounded-lg border border-[#C6D4CB] bg-white px-3.5 py-2.5 text-sm text-[#1A1A1A] placeholder:text-slate-400 focus:outline-none focus:border-[#0E7A3E] focus:ring-2 focus:ring-[#0E7A3E]/15"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor={`followup-${ind.id}`}
                        className="block text-xs font-semibold text-[#1A1A1A] mb-1.5"
                      >
                        Tindak Lanjut
                      </label>
                      <textarea
                        id={`followup-${ind.id}`}
                        rows={3}
                        maxLength={2000}
                        value={d.followUpNote}
                        onChange={(e) =>
                          updateDraft(ind.id, { followUpNote: e.target.value })
                        }
                        placeholder="Tuliskan rencana perbaikan, tenggat, atau langkah tindak lanjut..."
                        className="w-full rounded-lg border border-[#C6D4CB] bg-white px-3.5 py-2.5 text-sm text-[#1A1A1A] placeholder:text-slate-400 focus:outline-none focus:border-[#0E7A3E] focus:ring-2 focus:ring-[#0E7A3E]/15"
                      />
                    </div>
                  </div>

                  {/* Save Action Row */}
                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-[#E5ECE7]">
                    <p className="text-xs text-[#5A5A5A]">
                      {ind.assessment.updatedBy
                        ? `Terakhir diisi oleh ${ind.assessment.updatedBy}`
                        : 'Belum ada entri tersimpan untuk triwulan ini.'}
                    </p>
                    <div className="flex items-center gap-3">
                      {toast && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E9E4A]">
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          {toast}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => handleSaveSingle(ind)}
                        disabled={savingId === ind.id}
                        className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                          d.dirty || !isFilled
                            ? 'bg-[#0E7A3E] hover:bg-[#0A5A2E] text-white'
                            : 'bg-white border border-[#0E7A3E] text-[#0E7A3E] hover:bg-[#F1F8F4]'
                        }`}
                      >
                        <Save className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>
                          {savingId === ind.id
                            ? 'Menyimpan...'
                            : isFilled
                              ? 'Simpan Perubahan'
                              : 'Simpan Indikator'}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Ketua Tim Validation Drawer */}
                {isAdmin && (
                  <div className="px-5 py-4 sm:px-6 bg-[#FCF9EF] border-t border-[#EFE1B0]">
                    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                      <div className="flex-1 space-y-2.5">
                        <div className="flex items-center gap-2 text-xs font-bold text-[#0A5A2E]">
                          <ShieldCheck className="w-4 h-4 text-[#C9A227]" aria-hidden="true" />
                          <span>Validasi Ketua Tim ZI</span>
                          {!isFilled && (
                            <span className="font-normal text-[#5A5A5A]">
                              (Simpan indikator terlebih dahulu sebelum memvalidasi)
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {(
                            [
                              ['menunggu', 'Menunggu Validasi'],
                              ['tervalidasi', 'Tervalidasi'],
                              ['revisi', 'Perlu Revisi'],
                            ] as Array<[ValidationStatus, string]>
                          ).map(([st, label]) => (
                            <button
                              key={st}
                              type="button"
                              disabled={!isFilled}
                              onClick={() =>
                                setValDrafts((prev) => ({
                                  ...prev,
                                  [ind.id]: { ...vd, validationStatus: st },
                                }))
                              }
                              className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer disabled:opacity-45 ${
                                vd.validationStatus === st
                                  ? st === 'tervalidasi'
                                    ? 'bg-[#1E9E4A] text-white border-[#1E9E4A]'
                                    : st === 'revisi'
                                      ? 'bg-[#D32F2F] text-white border-[#D32F2F]'
                                      : 'bg-[#E8A800] text-[#1A1A1A] border-[#C99200]'
                                  : 'bg-white text-[#1A1A1A] border-[#C6D4CB] hover:border-[#0E7A3E]'
                              }`}
                            >
                              {label}
                            </button>
                          ))}
                        </div>
                        <input
                          type="text"
                          disabled={!isFilled}
                          maxLength={1500}
                          value={vd.validatorNote}
                          onChange={(e) =>
                            setValDrafts((prev) => ({
                              ...prev,
                              [ind.id]: { ...vd, validatorNote: e.target.value },
                            }))
                          }
                          placeholder="Catatan Ketua Tim (mis. verifikasi nomor SK atau arahan revisi)..."
                          className="w-full h-10 px-3.5 rounded-lg border border-[#C6D4CB] bg-white text-sm text-[#1A1A1A] placeholder:text-slate-400 focus:outline-none focus:border-[#0E7A3E] disabled:bg-slate-100"
                        />
                      </div>

                      <button
                        type="button"
                        disabled={!isFilled || validatingId === ind.id}
                        onClick={() => handleValidate(ind)}
                        className="h-10 px-4 rounded-lg bg-[#0A5A2E] hover:bg-[#06381C] disabled:opacity-45 text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors border border-[#C9A227]"
                      >
                        {validatingId === ind.id ? 'Menyimpan...' : 'Simpan Validasi'}
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
