import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  BarChart2,
  Eye,
  EyeOff,
  FileSpreadsheet,
  HeartHandshake,
  KeyRound,
  RefreshCw,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import { mozaigApi, setAuthToken } from '../lib/api';
import type { LoginOption, LoginTargetCode, SessionUser } from '../types/mozaig';
import {
  BRAND_ASSETS,
  BaliGoldFrieze,
  BaliHeaderOverlay,
  BdkBisaLogo,
  KemenagLogo,
} from './BaliOrnament';
import { OfficeLocationCard } from './OfficeLocationCard';
import { OfficialFooter } from './OfficialFooter';

const FALLBACK_OPTIONS: LoginOption[] = [
  {
    code: 'AREA_1',
    roman: 'I',
    title: 'Area I',
    fullLabel: 'Area I - Manajemen Perubahan',
    subtitle: 'Manajemen Perubahan',
    indicatorCount: 6,
    isAdmin: false,
  },
  {
    code: 'AREA_2',
    roman: 'II',
    title: 'Area II',
    fullLabel: 'Area II - Penataan Tatalaksana',
    subtitle: 'Penataan Tatalaksana',
    indicatorCount: 5,
    isAdmin: false,
  },
  {
    code: 'AREA_3',
    roman: 'III',
    title: 'Area III',
    fullLabel: 'Area III - Penataan Sistem Manajemen SDM Aparatur',
    subtitle: 'Penataan Sistem Manajemen SDM Aparatur',
    indicatorCount: 6,
    isAdmin: false,
  },
  {
    code: 'AREA_4',
    roman: 'IV',
    title: 'Area IV',
    fullLabel: 'Area IV - Penguatan Akuntabilitas Kinerja',
    subtitle: 'Penguatan Akuntabilitas Kinerja',
    indicatorCount: 5,
    isAdmin: false,
  },
  {
    code: 'AREA_5',
    roman: 'V',
    title: 'Area V',
    fullLabel: 'Area V - Penguatan Pengawasan',
    subtitle: 'Penguatan Pengawasan',
    indicatorCount: 7,
    isAdmin: false,
  },
  {
    code: 'AREA_6',
    roman: 'VI',
    title: 'Area VI',
    fullLabel: 'Area VI - Peningkatan Kualitas Pelayanan Publik',
    subtitle: 'Peningkatan Kualitas Pelayanan Publik',
    indicatorCount: 7,
    isAdmin: false,
  },
  {
    code: 'ADMIN',
    roman: 'ZI',
    title: 'Ketua Tim ZI',
    fullLabel: 'Ketua Tim ZI / Admin',
    subtitle: 'Validasi semua area, dashboard & pengaturan',
    indicatorCount: 36,
    isAdmin: true,
  },
];

function getOptionIcon(code: LoginTargetCode) {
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
    case 'AREA_6':
      return HeartHandshake;
    default:
      return Award;
  }
}

interface LoginViewProps {
  onLoginSuccess: (user: SessionUser) => void;
}

export function LoginView({ onLoginSuccess }: LoginViewProps) {
  const [options, setOptions] = useState<LoginOption[]>(FALLBACK_OPTIONS);
  const [selected, setSelected] = useState<LoginOption | null>(null);
  const [fullName, setFullName] = useState('');
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const formPanelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let active = true;
    mozaigApi
      .getLoginOptions()
      .then((res) => {
        if (active && res.options.length > 0) {
          setOptions(res.options);
        }
      })
      .catch(() => {
        // Keep static canonical options if initial fetch hits momentary startup delay
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSelectOption = (option: LoginOption) => {
    setSelected(option);
    setPin('');
    setErrorMsg(null);
    setTimeout(() => {
      formPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      nameInputRef.current?.focus();
    }, 60);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;

    const trimmedName = fullName.trim();
    if (trimmedName.length < 2) {
      setErrorMsg('Mohon isi Nama Lengkap Anda (minimal 2 karakter).');
      return;
    }
    if (!/^\d{4,8}$/.test(pin.trim())) {
      setErrorMsg(`PIN SALAH untuk ${selected.fullLabel}`);
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await mozaigApi.login({
        areaCode: selected.code,
        fullName: trimmedName,
        pin: pin.trim(),
      });
      setAuthToken(res.token);
      onLoginSuccess(res.user);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : `PIN SALAH untuk ${selected.fullLabel}`;
      setErrorMsg(msg);
      setPin('');
    } finally {
      setSubmitting(false);
    }
  };

  const areaOptions = options.filter((o) => !o.isAdmin);
  const adminOption = options.find((o) => o.isAdmin) ?? FALLBACK_OPTIONS[6];

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#EBF3EE] via-[#F4F8F5] to-[#E6EFEA] text-[#1A1A1A]">
      {/* Official Slim Top Identity Bar */}
      <header className="sticky top-0 z-40 relative bg-gradient-to-r from-emerald-900 via-[#0A5A2E] to-teal-800 text-white border-b-2 border-[#D4AF37] shadow-[0_4px_20px_-6px_rgba(6,78,59,0.45)] overflow-hidden">
        <div className="absolute inset-0 opacity-[0.07] pointer-events-none">
          <BaliHeaderOverlay />
        </div>
        <div className="relative z-10 max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <KemenagLogo className="w-10 h-10 sm:w-11 sm:h-11 shrink-0" />
            <div className="min-w-0">
              <p className="text-[10px] sm:text-[11px] font-semibold tracking-[0.12em] text-[#F4E3A1] truncate leading-none">
                BALAI DIKLAT KEAGAMAAN DENPASAR
              </p>
              <p className="text-base sm:text-xl font-extrabold font-display leading-tight text-white tracking-tight truncate mt-0.5">
                SISTEM MOZAIG
              </p>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-3 text-xs text-emerald-50/90 whitespace-nowrap shrink-0">
            <span>Kementerian Agama RI · BMBPSDM</span>
            <span className="h-4 w-px bg-[#D4AF37]/45" aria-hidden="true" />
            <span className="font-semibold text-[#F4E3A1]">Zona Integritas 2026</span>
          </div>
        </div>
      </header>

      {/* Balanced Full-Width Main Portal Grid (eliminates wasted side & bottom whitespace) */}
      <main className="flex-1 w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left Column (7 cols): Official Login Portal Card */}
          <section className="lg:col-span-7 mozaig-surface border border-[#CFE0D6] border-t-4 border-t-[#D4AF37] rounded-2xl overflow-hidden flex flex-col">
            {/* Soft-tinted Institutional Header */}
            <div className="px-5 py-5 sm:px-7 sm:py-6 bg-gradient-to-br from-[#F2F9F5] via-white to-[#FCF9EF] border-b border-[#E1ECE5]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
                  <KemenagLogo className="w-16 h-16 sm:w-[70px] sm:h-[70px] shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[10.5px] font-bold tracking-[0.12em] text-[#85660C] uppercase">
                      Kementerian Agama Republik Indonesia
                    </p>
                    <p className="text-xs sm:text-[13px] font-bold tracking-[0.06em] text-[#0E7A3E] mt-0.5">
                      BALAI DIKLAT KEAGAMAAN DENPASAR
                    </p>
                    <h1 className="text-2xl sm:text-[28px] font-extrabold font-display text-[#0A3A24] tracking-tight leading-tight mt-0.5">
                      SISTEM MOZAIG
                    </h1>
                    <p className="text-xs sm:text-[13px] text-[#4E5E55] mt-0.5 leading-snug">
                      Monitoring dan Evaluasi Zona Integritas Menuju WBK / WBBM
                    </p>
                  </div>
                </div>

                {/* BDK Denpasar BISA Core Values Badge */}
                <div className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-white/95 border border-[#D4E2D9] shadow-xs shrink-0 self-start sm:self-center">
                  <BdkBisaLogo className="w-10 h-10 sm:w-11 sm:h-11" />
                  <div className="min-w-0">
                    <p className="text-[11px] font-extrabold text-[#0A5A2E] tracking-wide leading-tight">
                      BDK DENPASAR BISA
                    </p>
                    <p className="text-[10.5px] text-[#4E5E55] leading-snug mt-0.5">
                      <strong className="text-[#1A1A1A]">B</strong>erbudaya ·{' '}
                      <strong className="text-[#1A1A1A]">I</strong>novatif
                      <br />
                      <strong className="text-[#1A1A1A]">S</strong>inergi ·{' '}
                      <strong className="text-[#1A1A1A]">A</strong>kuntabel
                    </p>
                  </div>
                </div>
              </div>

              {/* Green-Gold TPI 2026 Celebration Banner */}
              <div className="mt-4 relative rounded-xl bg-gradient-to-r from-emerald-900 via-[#0E7A3E] to-teal-800 text-white px-4 py-2.5 border border-[#D4AF37]/80 flex items-center gap-2.5 text-xs sm:text-[13px] shadow-xs overflow-hidden">
                <div className="absolute inset-0 opacity-[0.08] pointer-events-none">
                  <BaliHeaderOverlay />
                </div>
                <Award className="relative z-10 w-4 h-4 text-[#F4E3A1] shrink-0" aria-hidden="true" />
                <span className="relative z-10 font-semibold leading-snug">
                  BDK Denpasar Lolos Penilaian TPI Zona Integritas 2026 — Mari Pertahankan Menuju
                  WBBM
                </span>
              </div>
            </div>

            <BaliGoldFrieze className="w-full h-1.5 block" />

            {/* Interactive Login Body */}
            <div className="p-5 sm:p-7 flex-1 flex flex-col justify-between">
              {!selected ? (
                <div className="space-y-4 flex-1 flex flex-col justify-between">
                  <div className="space-y-4">
                    <div className="flex items-start gap-2.5">
                      <span
                        className="w-1 h-10 rounded-full bg-gradient-to-b from-[#D4AF37] to-[#0E7A3E] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <div>
                        <h2 className="text-base sm:text-lg font-extrabold font-display text-[#0A3A24] tracking-tight">
                          Login Koordinator Area &amp; Ketua Tim ZI
                        </h2>
                        <p className="mt-0.5 text-xs sm:text-[13px] text-[#5A5A5A] leading-snug">
                          Pilih tombol Area di bawah ini untuk mengisi Nama Lengkap dan PIN. Setelah
                          masuk, Anda langsung diarahkan ke formulir Self-Assessment area tersebut.
                        </p>
                      </div>
                    </div>

                    {/* 6 Area Buttons — consistent official Kemenag emerald green */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {areaOptions.map((opt) => {
                        const Icon = getOptionIcon(opt.code);
                        return (
                          <button
                            key={opt.code}
                            type="button"
                            onClick={() => handleSelectOption(opt)}
                            className="group text-left bg-gradient-to-br from-[#0E7A3E] to-[#09542B] hover:from-[#0A5A2E] hover:to-emerald-950 text-white rounded-xl p-4 border border-[#0A5A2E] border-t-2 border-t-[#D4AF37] shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A5A2E] focus-visible:ring-offset-2 min-h-[88px] flex flex-col justify-between cursor-pointer"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span className="w-6 h-6 rounded-lg bg-white/12 border border-[#F4E3A1]/30 flex items-center justify-center shrink-0">
                                  <Icon
                                    className="w-3.5 h-3.5 text-[#F4E3A1]"
                                    aria-hidden="true"
                                  />
                                </span>
                                <span className="font-mono text-xs font-bold text-[#F4E3A1]">
                                  Area {opt.roman}
                                </span>
                              </div>
                              <span className="text-[11px] text-emerald-100/90 tabular-nums whitespace-nowrap">
                                {opt.indicatorCount} indikator
                              </span>
                            </div>
                            <div className="mt-2 flex items-end justify-between gap-2">
                              <span className="text-[13.5px] sm:text-sm font-semibold text-white leading-snug">
                                {opt.fullLabel}
                              </span>
                              <ArrowRight
                                className="w-4 h-4 text-[#F4E3A1] group-hover:translate-x-1 transition-transform shrink-0 mb-0.5"
                                aria-hidden="true"
                              />
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {/* 7th Button: Ketua Tim ZI / Admin */}
                    <button
                      type="button"
                      onClick={() => handleSelectOption(adminOption)}
                      className="group w-full text-left bg-gradient-to-r from-emerald-900 via-[#0A5A2E] to-teal-800 hover:from-emerald-950 hover:via-[#074221] hover:to-teal-900 text-white rounded-xl p-4 sm:p-4.5 border-2 border-[#D4AF37] shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A227] focus-visible:ring-offset-2 cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div className="w-10 h-10 rounded-xl bg-[#D4AF37]/20 border border-[#F4E3A1]/80 flex items-center justify-center shrink-0">
                            <ShieldCheck className="w-5 h-5 text-[#F4E3A1]" aria-hidden="true" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm sm:text-base font-extrabold font-display text-white">
                              {adminOption.fullLabel}
                            </p>
                            <p className="text-[11.5px] sm:text-xs text-emerald-100/90 mt-0.5 leading-snug">
                              Validasi 36 indikator semua area, dashboard menyeluruh, laporan
                              triwulan &amp; pengaturan PIN/bobot LKE
                            </p>
                          </div>
                        </div>
                        <ArrowRight
                          className="w-5 h-5 text-[#F4E3A1] group-hover:translate-x-1 transition-transform shrink-0"
                          aria-hidden="true"
                        />
                      </div>
                    </button>
                  </div>

                  {/* Compact LKE Score Weight Formula Bar */}
                  <div className="mt-4 pt-3.5 border-t border-[#E1ECE5] flex flex-wrap items-center justify-between gap-2 text-xs text-[#4E5E55] tabular-nums">
                    <span>
                      Struktur LKE Resmi:{' '}
                      <strong className="text-[#0A5A2E]">Pengungkit 60</strong> +{' '}
                      <strong className="text-[#85660C]">Reform 30</strong> +{' '}
                      <strong className="text-teal-800">Hasil 10</strong> ={' '}
                      <strong className="text-[#0A3A24]">100</strong>
                    </span>
                    <span className="font-medium text-[#0A5A2E]">
                      36 Indikator WBBM · Tanpa Upload File
                    </span>
                  </div>
                </div>
              ) : (
                /* Selected Area PIN Entry Form */
                <div ref={formPanelRef} className="space-y-5">
                  <div className="rounded-xl bg-gradient-to-r from-emerald-900 via-[#0A5A2E] to-teal-800 text-white px-5 py-4 border border-[#D4AF37] flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-[#D4AF37]/20 border border-[#F4E3A1] flex items-center justify-center shrink-0 font-mono text-sm font-bold text-[#F4E3A1]">
                        {selected.roman}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm sm:text-base font-bold text-white leading-snug">
                          {selected.fullLabel}
                        </p>
                        <p className="text-xs text-emerald-100/90">
                          {selected.isAdmin
                            ? 'Hak akses penuh: Validasi & Pengaturan Semua Area'
                            : `Langsung membuka formulir Self-Assessment (${selected.indicatorCount} indikator)`}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelected(null);
                        setErrorMsg(null);
                        setPin('');
                      }}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#F4E3A1]/70 text-xs font-semibold text-[#F4E3A1] hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                      Ganti Area
                    </button>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Large high-contrast red error message */}
                    {errorMsg && (
                      <div
                        role="alert"
                        className="rounded-xl bg-[#D32F2F] text-white px-5 py-4 flex items-start gap-3 border border-red-800 shadow-xs"
                      >
                        <AlertCircle className="w-6 h-6 shrink-0 mt-0.5" aria-hidden="true" />
                        <div>
                          <p className="text-base sm:text-lg font-bold tracking-tight leading-snug">
                            {errorMsg}
                          </p>
                          <p className="text-xs text-red-100 mt-1">
                            Pastikan area yang dipilih sesuai dan masukkan PIN yang benar.
                          </p>
                        </div>
                      </div>
                    )}

                    <div>
                      <label
                        htmlFor="mozaig-fullname"
                        className="block text-sm font-semibold text-[#1A1A1A] mb-1.5"
                      >
                        Nama Lengkap
                      </label>
                      <div className="relative">
                        <UserCheck
                          className="w-4 h-4 text-[#0E7A3E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                          aria-hidden="true"
                        />
                        <input
                          ref={nameInputRef}
                          id="mozaig-fullname"
                          type="text"
                          required
                          maxLength={120}
                          autoComplete="name"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder={
                            selected.isAdmin
                              ? 'Contoh: Dr. H. Ahmad Fauzi, M.Ag.'
                              : 'Contoh: I Made Suardika, M.Pd.'
                          }
                          className="w-full h-12 pl-10 pr-4 rounded-xl border border-[#C6D6CC] bg-white text-[15px] text-[#1A1A1A] placeholder:text-slate-400 focus:outline-none focus:border-[#0E7A3E] focus:ring-2 focus:ring-[#0E7A3E]/20"
                        />
                      </div>
                      <p className="mt-1 text-xs text-[#5A5A5A]">
                        Nama akan tercatat pada riwayat pengisian dan validasi triwulan.
                      </p>
                    </div>

                    <div>
                      <label
                        htmlFor="mozaig-pin"
                        className="block text-sm font-semibold text-[#1A1A1A] mb-1.5"
                      >
                        PIN {selected.isAdmin ? 'Ketua Tim ZI' : `Koordinator Area ${selected.roman}`}
                      </label>
                      <div className="relative">
                        <KeyRound
                          className="w-4 h-4 text-[#0E7A3E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                          aria-hidden="true"
                        />
                        <input
                          id="mozaig-pin"
                          type={showPin ? 'text' : 'password'}
                          inputMode="numeric"
                          pattern="[0-9]*"
                          maxLength={8}
                          required
                          autoComplete="off"
                          value={pin}
                          onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 8))}
                          placeholder="Masukkan 4–8 digit PIN"
                          className="w-full h-12 pl-10 pr-12 rounded-xl border border-[#C6D6CC] bg-white font-mono text-lg tracking-[0.28em] text-[#1A1A1A] placeholder:tracking-normal placeholder:font-sans placeholder:text-sm placeholder:text-slate-400 focus:outline-none focus:border-[#0E7A3E] focus:ring-2 focus:ring-[#0E7A3E]/20 tabular-nums"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPin((v) => !v)}
                          aria-label={showPin ? 'Sembunyikan PIN' : 'Tampilkan PIN'}
                          className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-[#5A5A5A] hover:text-[#0E7A3E] cursor-pointer"
                        >
                          {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                      <button
                        type="submit"
                        disabled={submitting}
                        className="flex-1 h-12 px-6 rounded-xl bg-gradient-to-r from-[#0E7A3E] to-[#0A5A2E] hover:from-[#0A5A2E] hover:to-emerald-950 disabled:opacity-60 text-white font-semibold text-sm shadow-xs transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <span>
                          {submitting
                            ? 'Memverifikasi PIN...'
                            : selected.isAdmin
                              ? 'Masuk sebagai Ketua Tim ZI'
                              : `Masuk ke Form Area ${selected.roman}`}
                        </span>
                        {!submitting && <ArrowRight className="w-4 h-4" aria-hidden="true" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSelected(null);
                          setErrorMsg(null);
                          setPin('');
                        }}
                        className="h-12 px-5 rounded-xl bg-white border border-[#0E7A3E] text-[#0A5A2E] hover:bg-[#ECF5EF] text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                      >
                        Batal
                      </button>
                    </div>

                    <p className="text-xs text-[#5A5A5A] pt-3 border-t border-[#E1ECE5]">
                      Gunakan PIN resmi area yang diberikan Ketua Tim ZI (atau PIN uji coba
                      default). PIN dapat diubah kapan saja oleh Ketua Tim melalui menu Pengaturan.
                    </p>
                  </form>
                </div>
              )}
            </div>
          </section>

          {/* Right Column (5 cols): Kampus II Building Showcase + Official Address & Map */}
          <aside className="lg:col-span-5 flex flex-col gap-5">
            <figure className="group mozaig-surface rounded-2xl overflow-hidden border border-[#CFE0D6] border-t-4 border-t-[#D4AF37]">
              <div className="relative aspect-[16/9] overflow-hidden bg-emerald-950">
                <img
                  src={BRAND_ASSETS.gedungBdk}
                  alt="Gedung Kampus II Balai Diklat Keagamaan Denpasar dengan Bendera Merah Putih"
                  className="w-full h-full object-cover object-[center_42%] group-hover:scale-[1.03] transition-transform duration-500"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-emerald-950/92 via-emerald-950/45 to-transparent px-4 pt-10 pb-3.5 flex items-end justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-bold tracking-[0.14em] text-[#F4E3A1] uppercase">
                      Kampus II · Mengwitani, Badung
                    </p>
                    <p className="text-sm font-extrabold font-display text-white leading-tight mt-0.5">
                      Balai Diklat Keagamaan Denpasar
                    </p>
                  </div>
                  <KemenagLogo className="w-9 h-9 shrink-0" />
                </div>
              </div>
            </figure>

            <OfficeLocationCard stacked />
          </aside>
        </div>
      </main>

      <OfficialFooter />
    </div>
  );
}
