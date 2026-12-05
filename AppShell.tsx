import { useState } from 'react';
import type { ReactNode } from 'react';
import {
  BarChart3,
  CalendarClock,
  ClipboardCheck,
  FileBarChart2,
  Home,
  LogOut,
  Menu,
  Settings,
  X,
} from 'lucide-react';
import type { SessionUser } from '../types/mozaig';
import { BaliHeaderOverlay, KemenagLogo } from './BaliOrnament';
import { OfficialFooter } from './OfficialFooter';

export type NavTab =
  | 'beranda'
  | 'assessment'
  | 'dashboard'
  | 'laporan'
  | 'kalender'
  | 'settings';

interface AppShellProps {
  user: SessionUser;
  activeTab: NavTab;
  onChangeTab: (tab: NavTab) => void;
  onLogout: () => void;
  children: ReactNode;
}

export function AppShell({
  user,
  activeTab,
  onChangeTab,
  onLogout,
  children,
}: AppShellProps) {
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const isAdmin = user.role === 'ketua_tim';

  const navItems: Array<{
    id: NavTab;
    label: string;
    shortLabel: string;
    icon: typeof Home;
  }> = [
    {
      id: 'beranda',
      label: 'Beranda',
      shortLabel: 'Beranda',
      icon: Home,
    },
    {
      id: 'assessment',
      label: isAdmin ? 'Self-Assessment' : `Self-Assessment Area Saya`,
      shortLabel: isAdmin ? 'Isi LKE' : `Area ${user.areaRoman}`,
      icon: ClipboardCheck,
    },
    {
      id: 'dashboard',
      label: 'Dashboard',
      shortLabel: 'Dashboard',
      icon: BarChart3,
    },
    {
      id: 'laporan',
      label: 'Laporan TW',
      shortLabel: 'Laporan',
      icon: FileBarChart2,
    },
    {
      id: 'kalender',
      label: 'Kalender Monev',
      shortLabel: 'Kalender',
      icon: CalendarClock,
    },
    {
      id: 'settings',
      label: isAdmin ? 'Pengaturan' : 'Pengaturan / Bobot',
      shortLabel: 'Atur',
      icon: Settings,
    },
  ];

  const handleSelectNav = (id: NavTab) => {
    onChangeTab(id);
    setMobileDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#EBF3EE] via-[#F4F8F5] to-[#E8F1EC] text-[#1A1A1A]">
      {/* Official Sticky Top Header: Emerald-900 to Teal-800 Gradient + Gold Line */}
      <header className="sticky top-0 z-40 bg-gradient-to-r from-emerald-900 via-[#0A5A2E] to-teal-800 text-white border-b-2 border-[#D4AF37] shadow-[0_4px_20px_-6px_rgba(6,78,59,0.45)] overflow-hidden">
        <div className="absolute inset-0 opacity-[0.07] pointer-events-none">
          <BaliHeaderOverlay />
        </div>
        <div className="relative z-10 px-3 sm:px-5 lg:px-7 h-15 sm:h-16 flex items-center justify-between gap-3">
          {/* Left: Hamburger (mobile) + Kemenag Logo + Official Dual-Line Title */}
          <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Buka menu navigasi"
              className="lg:hidden p-2 -ml-1 rounded-lg text-white hover:bg-white/10 cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => handleSelectNav('beranda')}
              className="flex items-center gap-2.5 sm:gap-3 text-left min-w-0 cursor-pointer focus-visible:outline-none"
            >
              <KemenagLogo className="w-11 h-11 sm:w-12 sm:h-12 shrink-0" />
              <div className="min-w-0">
                <p className="text-[10px] sm:text-[11px] font-semibold tracking-[0.08em] text-[#F4E3A1] truncate leading-none">
                  BALAI DIKLAT KEAGAMAAN DENPASAR
                </p>
                <p className="text-base sm:text-xl font-bold font-display text-white tracking-tight truncate leading-tight mt-0.5">
                  SISTEM MOZAIG
                </p>
                <p className="hidden xl:block text-[11px] text-[#E6F3EB]/90 truncate leading-none mt-0.5">
                  Monitoring dan Evaluasi Zona Integritas Menuju WBK / WBBM
                </p>
              </div>
            </button>
          </div>

          {/* Right: Active Role Identity + Keluar Button */}
          <div className="flex items-center gap-2.5 sm:gap-4 shrink-0">
            <div className="text-right min-w-0 hidden sm:block">
              <p className="text-xs font-semibold text-[#F4E3A1] whitespace-nowrap truncate max-w-[290px]">
                {user.headerIdentity}
              </p>
              <p className="text-[11px] text-[#E6F3EB] whitespace-nowrap truncate max-w-[290px]">
                {user.fullName}
              </p>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 border border-[#D4AF37]/80 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5 text-[#F4E3A1]" aria-hidden="true" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </header>

      {/* Compact Mobile Identity Strip (non-sticky so sticky height stays well within cap) */}
      <div className="sm:hidden bg-[#E6F3EB] border-b border-[#C6D4CB] px-4 py-1.5 text-[11px] text-[#0A5A2E] flex items-center justify-between gap-2">
        <span className="font-semibold truncate">{user.headerIdentity}</span>
        <span className="text-[#5A5A5A] truncate max-w-[120px]">{user.fullName}</span>
      </div>

      {/* Body Wrapper: Desktop Sidebar + Main Viewport */}
      <div className="flex-1 flex min-w-0">
        {/* Desktop Emerald-Teal Official Sidebar */}
        <aside className="hidden lg:flex lg:w-[244px] shrink-0 flex-col bg-gradient-to-b from-emerald-900 via-[#094F2B] to-[#0E544C] text-white border-r border-[#D4AF37]/35 shadow-[4px_0_20px_-10px_rgba(6,78,59,0.35)]">
          <div className="px-4 pt-4 pb-2.5">
            <p className="px-2 text-[10.5px] font-bold tracking-[0.12em] text-[#F4E3A1]/90 uppercase">
              Menu Utama
            </p>
          </div>
          <nav className="flex-1 px-2.5 space-y-1" aria-label="Menu utama">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectNav(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13.5px] font-medium transition-all duration-150 text-left cursor-pointer whitespace-nowrap border ${
                    isActive
                      ? 'bg-[#0E7A3E] text-white border-[#D4AF37] font-semibold shadow-sm'
                      : 'text-emerald-50/90 hover:bg-white/10 hover:text-white border-transparent'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-[#F4E3A1]' : 'text-[#CFE6D8]'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Compact Role Summary Box at Bottom of Sidebar */}
          <div className="m-3 p-3.5 rounded-xl bg-[#06381C]/70 border border-[#C9A227]/35 text-xs space-y-1">
            <p className="text-[11px] text-[#F4E3A1] font-semibold">
              {isAdmin ? 'Ketua Tim ZI / Admin' : `Koordinator Area ${user.areaRoman}`}
            </p>
            <p className="text-white font-semibold truncate">{user.fullName}</p>
            {!isAdmin && (
              <p className="text-[11px] text-[#CFE6D8] leading-snug line-clamp-2">
                {user.areaName}
              </p>
            )}
          </div>
        </aside>

        {/* Mobile Slide-Over Drawer */}
        {mobileDrawerOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-black/50"
              onClick={() => setMobileDrawerOpen(false)}
              aria-hidden="true"
            />
            <aside className="relative z-10 w-[280px] max-w-[85vw] bg-[#0A5A2E] text-white flex flex-col h-full border-r-2 border-[#C9A227]">
              <div className="px-4 py-4 border-b border-white/15 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <KemenagLogo className="w-9 h-9 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold text-[#F4E3A1] truncate">
                      BDK DENPASAR
                    </p>
                    <p className="text-sm font-bold font-display text-white truncate">
                      SISTEM MOZAIG
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  aria-label="Tutup menu"
                  className="p-2 rounded-lg text-white hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectNav(item.id)}
                      className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-lg text-sm font-medium transition-colors text-left cursor-pointer border ${
                        isActive
                          ? 'bg-[#0E7A3E] text-white border-[#D4AF37] font-semibold'
                          : 'text-[#E6F3EB] hover:bg-white/10 border-transparent'
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-[#F4E3A1]' : 'text-[#CFE6D8]'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </nav>

              <div className="p-4 border-t border-white/15 space-y-3">
                <div className="text-xs">
                  <p className="text-[#F4E3A1] font-semibold">{user.headerIdentity}</p>
                  <p className="text-white mt-0.5 truncate">{user.fullName}</p>
                </div>
                <button
                  type="button"
                  onClick={onLogout}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-white/10 border border-[#D4AF37] text-white hover:bg-white/20 text-sm font-semibold cursor-pointer"
                >
                  <LogOut className="w-4 h-4 text-[#F4E3A1]" aria-hidden="true" />
                  Keluar
                </button>
              </div>
            </aside>
          </div>
        )}

        {/* Main Content Column — wider & tighter so zero wasted whitespace sits above footer */}
        <div className="flex-1 flex flex-col min-w-0 pb-14 lg:pb-0">
          <main className="flex-1 w-full max-w-[1440px] mx-auto px-3.5 sm:px-5 lg:px-7 py-4 sm:py-5 lg:py-6">
            {children}
          </main>
          <OfficialFooter />
        </div>
      </div>

      {/* Mobile Bottom Navigation Bar (compact single-line labels) */}
      <nav
        aria-label="Navigasi bawah seluler"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-14 bg-white border-t border-[#C6D4CB] grid grid-cols-6"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectNav(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 px-1 transition-colors cursor-pointer relative ${
                isActive ? 'text-[#0A5A2E] font-semibold' : 'text-[#5A5A5A]'
              }`}
            >
              {isActive && (
                <span
                  className="absolute top-0 inset-x-2 h-0.5 bg-[#C9A227]"
                  aria-hidden="true"
                />
              )}
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="text-[10px] leading-none truncate max-w-full">
                {item.shortLabel}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
