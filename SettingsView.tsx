import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  KeyRound,
  RotateCcw,
  Save,
  Scale,
  Users,
} from 'lucide-react';
import { ApiError, mozaigApi } from '../lib/api';
import { formatDateTimeId, formatNumberId } from '../lib/format';
import type {
  AreaCode,
  AreaDefinition,
  LoginTargetCode,
  QuarterCode,
  SessionUser,
  SettingsPayload,
} from '../types/mozaig';

type SettingsTab = 'pins' | 'weights' | 'users';

interface SettingsViewProps {
  user: SessionUser;
  onUnauthorized: () => void;
}

export function SettingsView({ user, onUnauthorized }: SettingsViewProps) {
  const isAdmin = user.role === 'ketua_tim';
  const [activeTab, setActiveTab] = useState<SettingsTab>(isAdmin ? 'pins' : 'weights');

  const [settings, setSettings] = useState<SettingsPayload | null>(null);
  const [readOnlyWeights, setReadOnlyWeights] = useState<{
    areas: AreaDefinition[];
    weightHasil: number;
    hasilMode: 'auto' | 'manual';
    formulaNote: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [noticeMsg, setNoticeMsg] = useState<string | null>(null);

  // PIN edit drafts
  const [pinDrafts, setPinDrafts] = useState<Record<string, { pin: string; confirm: string }>>({});
  const [savingPinCode, setSavingPinCode] = useState<LoginTargetCode | null>(null);

  // Weight edit drafts
  const [weightRows, setWeightRows] = useState<
    Array<{
      code: AreaCode;
      roman: string;
      name: string;
      indicatorCount: number;
      weightPengungkit: number;
      weightReform: number;
    }>
  >([]);
  const [weightHasil, setWeightHasil] = useState(10);
  const [hasilMode, setHasilMode] = useState<'auto' | 'manual'>('auto');
  const [quarterHasil, setQuarterHasil] = useState<
    Array<{
      code: QuarterCode;
      label: string;
      manualHasilBersih: number;
      manualHasilLayanan: number;
    }>
  >([]);
  const [savingWeights, setSavingWeights] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      if (isAdmin) {
        const res = await mozaigApi.getSettings();
        setSettings(res);
        setWeightRows(
          res.areas.map((a) => ({
            code: a.code,
            roman: a.roman,
            name: a.name,
            indicatorCount: a.indicatorCount,
            weightPengungkit: a.weightPengungkit,
            weightReform: a.weightReform,
          }))
        );
        setWeightHasil(res.weightHasil);
        setHasilMode(res.hasilMode);
        setQuarterHasil(res.quarters);
      } else {
        const info = await mozaigApi.getWeightsInfo();
        setReadOnlyWeights(info);
      }
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onUnauthorized();
        return;
      }
      setErrorMsg(err instanceof Error ? err.message : 'Gagal memuat pengaturan.');
    } finally {
      setLoading(false);
    }
  }, [isAdmin, onUnauthorized]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleSavePin = async (code: LoginTargetCode, label: string) => {
    const draft = pinDrafts[code] ?? { pin: '', confirm: '' };
    if (!/^\d{4,8}$/.test(draft.pin)) {
      setErrorMsg(`PIN baru untuk ${label} harus berupa 4–8 digit angka.`);
      return;
    }
    if (draft.pin !== draft.confirm) {
      setErrorMsg(`Konfirmasi PIN untuk ${label} tidak cocok.`);
      return;
    }

    setSavingPinCode(code);
    setErrorMsg(null);
    setNoticeMsg(null);
    try {
      const res = await mozaigApi.updatePin({ code, newPin: draft.pin });
      setSettings((prev) => (prev ? { ...prev, pins: res.pins } : prev));
      setPinDrafts((prev) => ({ ...prev, [code]: { pin: '', confirm: '' } }));
      setNoticeMsg(`PIN untuk ${label} berhasil diperbarui dan disimpan terenkripsi.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal memperbarui PIN.');
    } finally {
      setSavingPinCode(null);
    }
  };

  const sumPengungkit = weightRows.reduce((s, r) => s + (Number(r.weightPengungkit) || 0), 0);
  const sumReform = weightRows.reduce((s, r) => s + (Number(r.weightReform) || 0), 0);
  const sumTotal = sumPengungkit + sumReform + (Number(weightHasil) || 0);
  const totalValid = Math.abs(sumTotal - 100) <= 0.05;

  const handleSaveWeights = async () => {
    if (!totalValid) {
      setErrorMsg(
        `Total bobot harus tepat 100,0 (saat ini ${sumTotal.toFixed(1)}). Sesuaikan nilai Pengungkit, Reform, atau Hasil.`
      );
      return;
    }
    setSavingWeights(true);
    setErrorMsg(null);
    setNoticeMsg(null);
    try {
      const res = await mozaigApi.updateWeights({
        areas: weightRows.map((r) => ({
          code: r.code,
          weightPengungkit: Number(r.weightPengungkit) || 0,
          weightReform: Number(r.weightReform) || 0,
        })),
        weightHasil: Number(weightHasil) || 0,
        hasilMode,
        quarters: quarterHasil,
      });
      setSettings(res.settings);
      setNoticeMsg('Bobot LKE berhasil diperbarui. Seluruh nilai dashboard otomatis menyesuaikan.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menyimpan bobot LKE.');
    } finally {
      setSavingWeights(false);
    }
  };

  const handleResetWeights = async () => {
    setSavingWeights(true);
    setErrorMsg(null);
    setNoticeMsg(null);
    try {
      const res = await mozaigApi.resetWeights();
      setSettings(res.settings);
      setWeightRows(
        res.settings.areas.map((a) => ({
          code: a.code,
          roman: a.roman,
          name: a.name,
          indicatorCount: a.indicatorCount,
          weightPengungkit: a.weightPengungkit,
          weightReform: a.weightReform,
        }))
      );
      setWeightHasil(res.settings.weightHasil);
      setHasilMode(res.settings.hasilMode);
      setNoticeMsg('Bobot LKE dikembalikan ke standar default KemenPANRB (60 / 30 / 10).');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal mereset bobot.');
    } finally {
      setSavingWeights(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-10 w-60 bg-[#DCE6E0] rounded animate-pulse" />
        <div className="h-64 bg-white border border-[#D8E1DB] rounded-xl animate-pulse" />
      </div>
    );
  }

  // Non-admin (Koordinator) sees clean read-only Bobot LKE info (zero PIN controls)
  if (!isAdmin && readOnlyWeights) {
    const pSum = readOnlyWeights.areas.reduce((s, a) => s + a.weightPengungkit, 0);
    const rSum = readOnlyWeights.areas.reduce((s, a) => s + a.weightReform, 0);
    return (
      <div className="space-y-5">
        <div>
          <p className="text-xs font-semibold text-[#0E7A3E]">Referensi Perhitungan LKE</p>
          <h1 className="mt-1 text-2xl font-bold text-[#1A1A1A] tracking-tight">
            Informasi Bobot LKE KemenPANRB
          </h1>
          <p className="mt-1 text-sm text-[#5A5A5A]">
            Pengaturan PIN dan perubahan bobot hanya dapat dilakukan oleh Ketua Tim ZI / Admin.
          </p>
        </div>

        <div className="rounded-xl bg-[#FCF9EF] border border-[#C9A227] px-5 py-4 text-sm text-[#1A1A1A] flex items-start gap-3">
          <Info className="w-5 h-5 text-[#85660C] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-bold text-[#0A5A2E]">
              Nilai di MOZAIG dihitung dengan rumus yang sama dengan LKE
            </p>
            <p className="text-xs text-[#5A5A5A] mt-0.5">{readOnlyWeights.formulaNote}</p>
          </div>
        </div>

        <div className="mozaig-surface border border-[#CFE0D6] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm tabular-nums min-w-[560px]">
              <thead>
                <tr className="bg-[#0A5A2E] text-white border-b-2 border-[#C9A227] text-xs font-semibold">
                  <th className="py-3.5 px-5">Area Perubahan</th>
                  <th className="py-3.5 px-4 text-right">Indikator</th>
                  <th className="py-3.5 px-4 text-right">Bobot Pengungkit</th>
                  <th className="py-3.5 px-4 text-right">Bobot Reform</th>
                  <th className="py-3.5 px-5 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5ECE7]">
                {readOnlyWeights.areas.map((a) => (
                  <tr key={a.code}>
                    <td className="py-3.5 px-5 font-medium text-[#1A1A1A]">
                      Area {a.roman} — {a.name}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-xs">{a.indicatorCount}</td>
                    <td className="py-3.5 px-4 text-right font-mono text-[#0A5A2E]">
                      {formatNumberId(a.weightPengungkit, 1)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-[#85660C]">
                      {formatNumberId(a.weightReform, 1)}
                    </td>
                    <td className="py-3.5 px-5 text-right font-mono font-semibold text-[#0A5A2E]">
                      {formatNumberId(a.weightPengungkit + a.weightReform, 1)}
                    </td>
                  </tr>
                ))}
                <tr className="bg-[#F3F6F4] font-semibold">
                  <td className="py-3 px-5">
                    Komponen Hasil (Birokrasi Bersih &amp; Pelayanan Prima)
                  </td>
                  <td className="py-3 px-4 text-right text-xs text-[#5A5A5A]">—</td>
                  <td className="py-3 px-4 text-right font-mono text-[#5A5A5A]">—</td>
                  <td className="py-3 px-4 text-right font-mono text-[#5A5A5A]">—</td>
                  <td className="py-3 px-5 text-right font-mono text-[#0A5A2E]">
                    {formatNumberId(readOnlyWeights.weightHasil, 1)}
                  </td>
                </tr>
                <tr className="bg-[#0A5A2E] text-white font-semibold border-t-2 border-[#C9A227]">
                  <td className="py-3.5 px-5">Total Bobot LKE</td>
                  <td className="py-3.5 px-4 text-right font-mono">36</td>
                  <td className="py-3.5 px-4 text-right font-mono">{formatNumberId(pSum, 1)}</td>
                  <td className="py-3.5 px-4 text-right font-mono text-[#F4E3A1]">
                    {formatNumberId(rSum, 1)}
                  </td>
                  <td className="py-3.5 px-5 text-right font-mono text-[#F4E3A1]">
                    {formatNumberId(pSum + rSum + readOnlyWeights.weightHasil, 1)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#0E7A3E]">
            Administrasi Khusus Ketua Tim ZI / Admin
          </p>
          <h1 className="mt-1 text-2xl sm:text-[28px] font-bold text-[#1A1A1A] tracking-tight">
            Pengaturan Sistem MOZAIG
          </h1>
          <p className="mt-1 text-sm text-[#5A5A5A]">
            Kelola PIN akses per Area, bobot resmi LKE KemenPANRB, dan direktori akun koordinator.
          </p>
        </div>

        <div className="inline-flex items-center p-1 bg-[#E5ECE7] border border-[#D8E1DB] rounded-lg self-start md:self-auto overflow-x-auto max-w-full">
          <button
            type="button"
            onClick={() => {
              setActiveTab('pins');
              setErrorMsg(null);
              setNoticeMsg(null);
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold whitespace-nowrap cursor-pointer ${
              activeTab === 'pins'
                ? 'bg-[#0E7A3E] text-white'
                : 'text-[#1A1A1A] hover:text-[#0A5A2E]'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
            Pengaturan PIN
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('weights');
              setErrorMsg(null);
              setNoticeMsg(null);
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold whitespace-nowrap cursor-pointer ${
              activeTab === 'weights'
                ? 'bg-[#0E7A3E] text-white'
                : 'text-[#1A1A1A] hover:text-[#0A5A2E]'
            }`}
          >
            <Scale className="w-3.5 h-3.5" aria-hidden="true" />
            Pengaturan Bobot LKE
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('users');
              setErrorMsg(null);
              setNoticeMsg(null);
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold whitespace-nowrap cursor-pointer ${
              activeTab === 'users'
                ? 'bg-[#0E7A3E] text-white'
                : 'text-[#1A1A1A] hover:text-[#0A5A2E]'
            }`}
          >
            <Users className="w-3.5 h-3.5" aria-hidden="true" />
            Direktori Koordinator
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

      {noticeMsg && (
        <div
          role="status"
          className="rounded-lg bg-[#F1F8F4] border border-[#1E9E4A]/45 px-4 py-3 text-sm text-[#0A5A2E] flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0 text-[#1E9E4A]" aria-hidden="true" />
          <span>{noticeMsg}</span>
        </div>
      )}

      {/* TAB 1: Pengaturan PIN */}
      {activeTab === 'pins' && settings && (
        <section className="mozaig-surface border border-[#CFE0D6] border-t-[3px] border-t-[#C9A227] rounded-2xl overflow-hidden">
          <div className="px-5 py-4 sm:px-6 border-b border-[#E5ECE7]">
            <h2 className="text-base sm:text-lg font-bold text-[#1A1A1A]">
              Ubah PIN Akses per Area (Terenkripsi di Server)
            </h2>
            <p className="text-xs text-[#5A5A5A] mt-0.5">
              Demi keamanan, PIN tersimpan dalam bentuk hash satu arah dan tidak ditampilkan
              kembali. Masukkan 4–8 digit angka untuk mengganti PIN.
            </p>
          </div>

          <div className="divide-y divide-[#E5ECE7]">
            {settings.pins.map((item) => {
              const draft = pinDrafts[item.code] ?? { pin: '', confirm: '' };
              const busy = savingPinCode === item.code;
              return (
                <div
                  key={item.code}
                  className="p-5 sm:px-6 flex flex-col xl:flex-row xl:items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="font-mono text-xs font-bold text-[#85660C]">
                        {item.code === 'ADMIN' ? 'ADMIN' : `Area ${item.roman}`}
                      </span>
                      <span className="text-sm font-semibold text-[#1A1A1A]">{item.label}</span>
                    </div>
                    <p className="text-xs text-[#5A5A5A] mt-1 tabular-nums">
                      {item.isEnvOverridden ? (
                        <span className="text-[#0A5A2E] font-semibold">
                          Dikunci oleh variabel lingkungan server (Secrets)
                        </span>
                      ) : item.isDefaultPin ? (
                        <span className="text-[#A67800] font-semibold">
                          Masih menggunakan PIN uji coba default — disarankan diganti sebelum rilis
                        </span>
                      ) : (
                        <span className="text-[#1E9E4A] font-semibold">
                          PIN kustom aktif · Diubah {formatDateTimeId(item.updatedAt)} oleh{' '}
                          {item.updatedBy ?? 'Admin'}
                        </span>
                      )}
                      <span> · {item.recentUsers} pengguna tercatat</span>
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
                    <input
                      type="password"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={8}
                      disabled={item.isEnvOverridden}
                      value={draft.pin}
                      onChange={(e) =>
                        setPinDrafts((prev) => ({
                          ...prev,
                          [item.code]: {
                            ...draft,
                            pin: e.target.value.replace(/\D/g, '').slice(0, 8),
                          },
                        }))
                      }
                      placeholder="PIN baru (4–8 digit)"
                      aria-label={`PIN baru untuk ${item.label}`}
                      className="h-10 w-full sm:w-40 px-3 rounded-lg border border-[#C6D4CB] font-mono text-sm focus:outline-none focus:border-[#0E7A3E] disabled:bg-slate-100"
                    />
                    <input
                      type="password"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={8}
                      disabled={item.isEnvOverridden}
                      value={draft.confirm}
                      onChange={(e) =>
                        setPinDrafts((prev) => ({
                          ...prev,
                          [item.code]: {
                            ...draft,
                            confirm: e.target.value.replace(/\D/g, '').slice(0, 8),
                          },
                        }))
                      }
                      placeholder="Ulangi PIN"
                      aria-label={`Konfirmasi PIN untuk ${item.label}`}
                      className="h-10 w-full sm:w-36 px-3 rounded-lg border border-[#C6D4CB] font-mono text-sm focus:outline-none focus:border-[#0E7A3E] disabled:bg-slate-100"
                    />
                    <button
                      type="button"
                      disabled={busy || item.isEnvOverridden || !draft.pin}
                      onClick={() => void handleSavePin(item.code, item.label)}
                      className="h-10 px-4 rounded-lg bg-[#0E7A3E] hover:bg-[#0A5A2E] disabled:opacity-45 text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
                    >
                      {busy ? 'Menyimpan...' : 'Simpan PIN'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 2: Pengaturan Bobot LKE */}
      {activeTab === 'weights' && settings && (
        <div className="space-y-5">
          {/* Mandatory explicit note */}
          <div className="rounded-xl bg-[#FCF9EF] border border-[#C9A227] px-5 py-4 text-sm text-[#1A1A1A] flex items-start gap-3">
            <Info className="w-5 h-5 text-[#85660C] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-bold text-[#0A5A2E]">
                Nilai di MOZAIG dihitung dengan rumus yang sama dengan LKE
              </p>
              <p className="text-xs text-[#5A5A5A] mt-0.5">
                Standar KemenPANRB: Pengungkit (maks. 60) + Reform (maks. 30) + Hasil (maks. 10) =
                Total 100. Pastikan jumlah seluruh bobot tepat 100,0 sebelum menyimpan.
              </p>
            </div>
          </div>

          <section className="mozaig-surface border border-[#CFE0D6] rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm tabular-nums min-w-[640px]">
                <thead>
                  <tr className="bg-[#0A5A2E] text-white border-b-2 border-[#C9A227] text-xs font-semibold">
                    <th className="py-3.5 px-5">Area Perubahan</th>
                    <th className="py-3.5 px-4 text-right">Indikator</th>
                    <th className="py-3.5 px-4 text-right">Bobot Pengungkit</th>
                    <th className="py-3.5 px-4 text-right">Bobot Reform</th>
                    <th className="py-3.5 px-5 text-right">Subtotal Area</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5ECE7]">
                  {weightRows.map((row, idx) => (
                    <tr key={row.code}>
                      <td className="py-3 px-5 font-medium text-[#1A1A1A]">
                        Area {row.roman} — {row.name}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-xs text-[#5A5A5A]">
                        {row.indicatorCount}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <input
                          type="number"
                          min={0}
                          max={60}
                          step={0.5}
                          value={row.weightPengungkit}
                          onChange={(e) => {
                            const val = Math.max(0, Number(e.target.value) || 0);
                            setWeightRows((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, weightPengungkit: val } : item
                              )
                            );
                          }}
                          className="w-24 h-9 px-2.5 rounded-lg border border-[#C6D4CB] text-right font-mono text-sm font-bold text-[#0A5A2E] focus:outline-none focus:border-[#0E7A3E]"
                        />
                      </td>
                      <td className="py-3 px-4 text-right">
                        <input
                          type="number"
                          min={0}
                          max={30}
                          step={0.5}
                          value={row.weightReform}
                          onChange={(e) => {
                            const val = Math.max(0, Number(e.target.value) || 0);
                            setWeightRows((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, weightReform: val } : item
                              )
                            );
                          }}
                          className="w-24 h-9 px-2.5 rounded-lg border border-[#C6D4CB] text-right font-mono text-sm font-bold text-[#85660C] focus:outline-none focus:border-[#C9A227]"
                        />
                      </td>
                      <td className="py-3 px-5 text-right font-mono font-bold text-[#0A5A2E]">
                        {formatNumberId(row.weightPengungkit + row.weightReform, 1)}
                      </td>
                    </tr>
                  ))}

                  <tr className="bg-[#F3F6F4]">
                    <td className="py-3 px-5 font-semibold text-[#1A1A1A]">
                      Komponen Hasil (Birokrasi Bersih &amp; Pelayanan Prima)
                    </td>
                    <td className="py-3 px-4 text-right text-xs text-[#5A5A5A]">—</td>
                    <td className="py-3 px-4 text-right text-xs text-[#5A5A5A]">—</td>
                    <td className="py-3 px-4 text-right text-xs text-[#5A5A5A]">—</td>
                    <td className="py-3 px-5 text-right">
                      <input
                        type="number"
                        min={0}
                        max={30}
                        step={0.5}
                        value={weightHasil}
                        onChange={(e) =>
                          setWeightHasil(Math.max(0, Number(e.target.value) || 0))
                        }
                        className="w-24 h-9 px-2.5 rounded-lg border border-[#C6D4CB] text-right font-mono text-sm font-bold text-[#0A5A2E] bg-white focus:outline-none focus:border-[#0E7A3E]"
                      />
                    </td>
                  </tr>

                  <tr
                    className={`font-semibold border-t-2 border-[#C9A227] ${
                      totalValid ? 'bg-[#0A5A2E] text-white' : 'bg-[#D32F2F] text-white'
                    }`}
                  >
                    <td className="py-3.5 px-5">
                      Total Bobot Keseluruhan {totalValid ? '(Valid = 100)' : '(Harus tepat 100!)'}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono">36</td>
                    <td className="py-3.5 px-4 text-right font-mono">
                      {formatNumberId(sumPengungkit, 1)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-[#F4E3A1]">
                      {formatNumberId(sumReform, 1)}
                    </td>
                    <td className="py-3.5 px-5 text-right font-mono text-[#F4E3A1]">
                      {formatNumberId(sumTotal, 1)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Komponen Hasil Mode */}
            <div className="p-5 sm:p-6 border-t border-[#E5ECE7] space-y-4">
              <div>
                <p className="text-xs font-semibold text-[#1A1A1A]">
                  Cara Perhitungan Nilai Hasil (Maks. {formatNumberId(weightHasil, 1)})
                </p>
                <div className="mt-2 inline-flex items-center p-1 bg-[#F3F6F4] rounded-lg border border-[#D8E1DB]">
                  <button
                    type="button"
                    onClick={() => setHasilMode('auto')}
                    className={`px-3.5 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                      hasilMode === 'auto'
                        ? 'bg-[#0E7A3E] text-white'
                        : 'text-[#1A1A1A] hover:text-[#0A5A2E]'
                    }`}
                  >
                    Otomatis dari Area IV–VI
                  </button>
                  <button
                    type="button"
                    onClick={() => setHasilMode('manual')}
                    className={`px-3.5 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                      hasilMode === 'manual'
                        ? 'bg-[#0E7A3E] text-white'
                        : 'text-[#1A1A1A] hover:text-[#0A5A2E]'
                    }`}
                  >
                    Input Indeks Resmi per TW
                  </button>
                </div>
              </div>

              {hasilMode === 'manual' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1 tabular-nums">
                  {quarterHasil.map((q, idx) => (
                    <div
                      key={q.code}
                      className="p-3.5 rounded-lg bg-[#F3F6F4] border border-[#D8E1DB] space-y-2.5"
                    >
                      <p className="text-xs font-bold text-[#0A5A2E]">{q.label}</p>
                      <div>
                        <label className="block text-[11px] text-[#5A5A5A] mb-1">
                          Birokrasi Bersih (0–100)
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={q.manualHasilBersih}
                          onChange={(e) => {
                            const val = Math.max(0, Math.min(100, Number(e.target.value) || 0));
                            setQuarterHasil((prev) =>
                              prev.map((it, i) =>
                                i === idx ? { ...it, manualHasilBersih: val } : it
                              )
                            );
                          }}
                          className="w-full h-8 px-2.5 rounded border border-[#C6D4CB] bg-white font-mono text-xs text-right"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-[#5A5A5A] mb-1">
                          Pelayanan Prima (0–100)
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={q.manualHasilLayanan}
                          onChange={(e) => {
                            const val = Math.max(0, Math.min(100, Number(e.target.value) || 0));
                            setQuarterHasil((prev) =>
                              prev.map((it, i) =>
                                i === idx ? { ...it, manualHasilLayanan: val } : it
                              )
                            );
                          }}
                          className="w-full h-8 px-2.5 rounded border border-[#C6D4CB] bg-white font-mono text-xs text-right"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-[#E5ECE7]">
                <button
                  type="button"
                  disabled={savingWeights}
                  onClick={() => void handleResetWeights()}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-white border border-[#0E7A3E] text-xs font-semibold text-[#0E7A3E] hover:bg-[#F1F8F4] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  Reset ke Default KemenPANRB
                </button>
                <button
                  type="button"
                  disabled={savingWeights || !totalValid}
                  onClick={() => void handleSaveWeights()}
                  className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#0E7A3E] hover:bg-[#0A5A2E] disabled:opacity-45 text-white text-xs font-semibold cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" aria-hidden="true" />
                  {savingWeights ? 'Menyimpan...' : 'Simpan Bobot LKE'}
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: Direktori Koordinator */}
      {activeTab === 'users' && settings && (
        <section className="mozaig-surface border border-[#CFE0D6] rounded-2xl overflow-hidden">
          <div className="px-5 py-4 sm:px-6 border-b border-[#E5ECE7]">
            <h2 className="text-base sm:text-lg font-bold text-[#1A1A1A]">
              Direktori Pengguna &amp; Kesiapan Akun Pegawai
            </h2>
            <p className="text-xs text-[#5A5A5A] mt-0.5">
              Struktur database <code className="font-mono">users</code> sudah menyiapkan kolom{' '}
              <code className="font-mono">email</code>, <code className="font-mono">nip</code>,
              dan <code className="font-mono">password_hash</code> agar siap ditingkatkan ke login
              email/password resmi per pegawai di tahap berikutnya.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm tabular-nums min-w-[660px]">
              <thead>
                <tr className="bg-[#0A5A2E] text-white border-b-2 border-[#C9A227] text-xs font-semibold">
                  <th className="py-3.5 px-5">Nama Lengkap</th>
                  <th className="py-3.5 px-4">Peran / Area</th>
                  <th className="py-3.5 px-4">Metode Login</th>
                  <th className="py-3.5 px-4">Email / NIP (Tahap 2)</th>
                  <th className="py-3.5 px-5 text-right">Login Terakhir</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5ECE7] text-xs">
                {settings.users.map((u) => (
                  <tr key={u.id} className="hover:bg-[#F1F8F4]/70">
                    <td className="py-3 px-5 font-semibold text-[#1A1A1A]">{u.fullName}</td>
                    <td className="py-3 px-4 text-[#1A1A1A]">
                      {u.role === 'ketua_tim'
                        ? 'Ketua Tim ZI / Admin'
                        : `Koordinator ${u.areaCode.replace('AREA_', 'Area ')}`}
                    </td>
                    <td className="py-3 px-4 font-mono text-[#0A5A2E]">
                      {u.authProvider === 'pin' ? 'PIN Area' : 'Email/Password'}
                    </td>
                    <td className="py-3 px-4 text-[#5A5A5A]">
                      {u.email || u.nip || 'Belum ditautkan'}
                    </td>
                    <td className="py-3 px-5 text-right text-[#5A5A5A]">
                      {formatDateTimeId(u.lastLoginAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
