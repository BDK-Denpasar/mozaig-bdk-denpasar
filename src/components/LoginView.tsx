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
import { BaliGoldFrieze, BaliHeaderOverlay, BdkBisaLogo, KemenagLogo } from './BaliOrnament';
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
    <div className="min-h-screen flex flex-col bg-[#F3F6F4] text-[#1A1A1A]">
      {/* Official Slim Top Identity Bar */}
      <header className="relative bg-[#0A5A2E] text-white border-b-2 border-[#C9A227] overflow-hidden">
        <div className="absolute inset-0 opacity-[0.07] pointer-events-none">
          <BaliHeaderOverlay />
        </div>
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <KemenagLogo className="w-10 h-10 shrink-0" />
            <div className="min-w-0">
              <p className="text-[11px] font-semibold tracking-wider text-[#F4E3A1] truncate">
                BALAI DIKLAT KEAGAMAAN DENPASAR
              </p>
              <p className="text-base sm:text-lg font-bold font-display leading-tight text-white truncate">
                SISTEM MOZAIG
              </p>
            </div>
          </div>
          <p className="hidden md:block text-xs text-[#E6F3EB] whitespace-nowrap shrink-0">
            Kementerian Agama RI · BMBPSDM
          </p>
        </div>
      </header>

      {/* Main White Centered Login Card + Official Address & Map */}
      <main className="flex-1 flex flex-col items-center justify-center gap-6 px-4 py-8 sm:px-6 sm:py-12">
        <div className="w-full max-w-3xl bg-white border border-[#D8E1DB] border-t-4 border-t-[#C9A227] rounded-2xl overflow-hidden shadow-xs">
          {/* Card Institutional Header */}
          <div className="px-6 pt-8 pb-6 sm:px-10 text-center border-b border-[#E5ECE7] bg-white">
            <div className="flex items-center justify-center">
              <KemenagLogo className="w-20 h-20 sm:w-24 sm:h-24" />
            </div>
            <p className="mt-3 text-[11px] font-semibold tracking-[0.14em] text-[#85660C]">
              KEMENTERIAN AGAMA REPUBLIK INDONESIA
            </p>
            <p className="mt-0.5 text-xs sm:text-sm font-bold tracking-[0.1em] text-[#0E7A3E]">
              BALAI DIKLAT KEAGAMAAN DENPASAR
            </p>
            <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold font-display text-[#1A1A1A] tracking-tight">
              SISTEM MOZAIG
            </h1>
            <p className="mt-1.5 text-sm text-[#5A5A5A] max-w-lg mx-auto">
              Monitoring dan Evaluasi Zona Integritas Menuju WBK / WBBM
            </p>

            {/* BDK Denpasar BISA Core Values Lockup */}
            <div className="mt-4 inline-flex items-center gap-3 px-4 py-2 rounded-xl bg-[#F3F6F4] border border-[#D8E1DB] text-left">
              <BdkBisaLogo className="w-11 h-11" />
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#0A5A2E] tracking-wide leading-tight">
                  BDK DENPASAR BISA
                </p>
                <p className="text-[11px] text-[#5A5A5A] leading-snug">
                  <strong className="text-[#1A1A1A]">B</strong>erbudaya ·{' '}
                  <strong className="text-[#1A1A1A]">I</strong>novatif ·{' '}
                  <strong className="text-[#1A1A1A]">S</strong>inergi ·{' '}
                  <strong className="text-[#1A1A1A]">A</strong>kuntabel
                </p>
              </div>
            </div>

            {/* Subtle Green-Gold Celebration Notice */}
            <div className="mt-5 mx-auto max-w-2xl rounded-lg bg-[#0A5A2E] text-white px-4 py-2.5 border border-[#C9A227]/70 flex items-center justify-center gap-2 text-xs sm:text-[13px]">
              <Award className="w-4 h-4 text-[#F4E3A1] shrink-0" aria-hidden="true" />
              <span className="font-medium leading-snug">
                BDK Denpasar Lolos Penilaian TPI Zona Integritas 2026 — Menuju WBBM
              </span>
            </div>
          </div>

          <BaliGoldFrieze className="w-full h-1.5 block" />

          {/* Interactive Body */}
          <div className="p-6 sm:p-10">
            {!selected ? (
              <div className="space-y-5">
                <div className="text-center sm:text-left">
                  <h2 className="text-lg sm:text-xl font-bold text-[#1A1A1A]">
                    Login Koordinator Area &amp; Ketua Tim ZI
                  </h2>
                  <p className="mt-1 text-sm text-[#5A5A5A]">
                    Klik tombol Area di bawah ini untuk mengisi Nama Lengkap dan PIN. Setelah masuk,
                    Anda langsung diarahkan ke formulir Self-Assessment area tersebut.
                  </p>
                </div>

                {/* 6 Area Buttons — consistent official Kemenag green (NOT multi-colored) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {areaOptions.map((opt) => {
                    const Icon = getOptionIcon(opt.code);
                    return (
                      <button
                        key={opt.code}
                        type="button"
                        onClick={() => handleSelectOption(opt)}
                        className="group text-left bg-[#0E7A3E] hover:bg-[#0A5A2E] text-white rounded-xl p-4 sm:p-5 border border-[#0A5A2E] border-t-2 border-t-[#D4AF37] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A5A2E] focus-visible:ring-offset-2 min-h-[98px] flex flex-col justify-between cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <Icon
                              className="w-4 h-4 text-[#F4E3A1] shrink-0"
                              aria-hidden="true"
                            />
                            <span className="font-mono text-xs font-semibold text-[#F4E3A1]">
                              Area {opt.roman}
                            </span>
                          </div>
                          <span className="text-[11px] text-[#E6F3EB] tabular-nums whitespace-nowrap">
                            {opt.indicatorCount} indikator
                          </span>
                        </div>
                        <div className="mt-2.5 flex items-end justify-between gap-2">
                          <span className="text-[14.5px] font-semibold text-white leading-snug">
                            {opt.fullLabel}
                          </span>
                          <ArrowRight
                            className="w-4 h-4 text-[#F4E3A1] group-hover:translate-x-0.5 transition-transform shrink-0 mb-0.5"
                            aria-hidden="true"
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* 7th Button: Ketua Tim ZI / Admin (Deep Kemenag Green + Gold border) */}
                <button
                  type="button"
                  onClick={() => handleSelectOption(adminOption)}
                  className="group w-full text-left bg-[#0A5A2E] hover:bg-[#06381C] text-white rounded-xl p-5 border-2 border-[#C9A227] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A227] focus-visible:ring-offset-2 cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-11 h-11 rounded-lg bg-[#C9A227]/20 border border-[#D4AF37] flex items-center justify-center shrink-0">
                        <ShieldCheck className="w-5 h-5 text-[#F4E3A1]" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-base font-bold font-display text-white">
                          {adminOption.fullLabel}
                        </p>
                        <p className="text-xs text-[#E6F3EB] mt-0.5 leading-snug">
                          Validasi 36 indikator semua area, dashboard menyeluruh, laporan triwulan
                          &amp; pengaturan PIN/bobot LKE
                        </p>
                      </div>
                    </div>
                    <ArrowRight
                      className="w-5 h-5 text-[#F4E3A1] group-hover:translate-x-0.5 transition-transform shrink-0"
                      aria-hidden="true"
                    />
                  </div>
                </button>

                {/* Concise LKE weight reminder row */}
                <div className="pt-4 border-t border-[#E5ECE7] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#5A5A5A] tabular-nums">
                  <span>
                    Struktur LKE Resmi: <strong className="text-[#0A5A2E]">Pengungkit 60</strong> +{' '}
                    <strong className="text-[#85660C]">Reform 30</strong> +{' '}
                    <strong className="text-[#0A5A2E]">Hasil 10</strong> = Total 100
                  </span>
                  <span>36 Indikator WBBM · Tanpa Upload File</span>
                </div>
              </div>
            ) : (
              /* Selected Area PIN Entry Form */
              <div ref={formPanelRef} className="space-y-6">
                <div className="rounded-xl bg-[#0A5A2E] text-white px-5 py-4 border border-[#C9A227] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-lg bg-[#C9A227]/20 border border-[#D4AF37] flex items-center justify-center shrink-0 font-mono text-sm font-bold text-[#F4E3A1]">
                      {selected.roman}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm sm:text-base font-bold text-white leading-snug">
                        {selected.fullLabel}
                      </p>
                      <p className="text-xs text-[#E6F3EB]">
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
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D4AF37]/70 text-xs font-semibold text-[#F4E3A1] hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    Ganti Area
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Large high-contrast red error message */}
                  {errorMsg && (
                    <div
                      role="alert"
                      className="rounded-lg bg-[#D32F2F] text-white px-5 py-4 flex items-start gap-3 border border-red-800"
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
                        className="w-full h-12 pl-10 pr-4 rounded-lg border border-[#C6D4CB] bg-white text-[15px] text-[#1A1A1A] placeholder:text-slate-400 focus:outline-none focus:border-[#0E7A3E] focus:ring-2 focus:ring-[#0E7A3E]/20"
                      />
                    </div>
                    <p className="mt-1.5 text-xs text-[#5A5A5A]">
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
                        className="w-full h-12 pl-10 pr-12 rounded-lg border border-[#C6D4CB] bg-white font-mono text-lg tracking-[0.28em] text-[#1A1A1A] placeholder:tracking-normal placeholder:font-sans placeholder:text-sm placeholder:text-slate-400 focus:outline-none focus:border-[#0E7A3E] focus:ring-2 focus:ring-[#0E7A3E]/20 tabular-nums"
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
                      className="flex-1 h-12 px-6 rounded-lg bg-[#0E7A3E] hover:bg-[#0A5A2E] disabled:opacity-60 text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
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
                      className="h-12 px-5 rounded-lg bg-white border border-[#0E7A3E] text-[#0E7A3E] hover:bg-[#F1F8F4] text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Batal
                    </button>
                  </div>

                  <p className="text-xs text-[#5A5A5A] pt-3 border-t border-[#E5ECE7]">
                    Gunakan PIN resmi area yang diberikan Ketua Tim ZI (atau PIN uji coba default).
                    PIN dapat diubah kapan saja oleh Ketua Tim melalui menu Pengaturan.
                  </p>
                </form>
              </div>
            )}
          </div>
        </div>

        {/* Official Office Address & Interactive Map */}
        <div className="w-full max-w-3xl">
          <OfficeLocationCard compact />
        </div>
      </main>

      <OfficialFooter />
    </div>
  );
}
