import { useCallback, useState } from 'react';
import { AppShell } from './components/AppShell';
import type { NavTab } from './components/AppShell';
import { BerandaView } from './components/BerandaView';
import { DashboardView } from './components/DashboardView';
import { LoginView } from './components/LoginView';
import { ReportsRemindersView } from './components/ReportsRemindersView';
import { SelfAssessmentView } from './components/SelfAssessmentView';
import { SettingsView } from './components/SettingsView';
import { mozaigApi, setAuthToken } from './lib/api';
import type {
  AreaCode,
  QuarterCode,
  QuarterFilter,
  SessionUser,
} from './types/mozaig';

export default function App() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [activeTab, setActiveTab] = useState<NavTab>('assessment');
  const [adminAreaCode, setAdminAreaCode] = useState<AreaCode>('AREA_1');
  const [assessmentQuarter, setAssessmentQuarter] = useState<QuarterCode>('TW4');
  const [dashboardQuarterFilter, setDashboardQuarterFilter] =
    useState<QuarterFilter>('TW4');

  const handleLoginSuccess = useCallback((loggedInUser: SessionUser) => {
    setUser(loggedInUser);
    if (loggedInUser.role === 'koordinator') {
      // STRICTLY preserved login flow: Coordinator enters directly into their clicked Area's
      // Self-Assessment form with NO extra area picker and NO default fallback to Area I.
      setAdminAreaCode(loggedInUser.areaCode as AreaCode);
      setActiveTab('assessment');
    } else {
      // Ketua Tim ZI / Admin enters on the official Beranda (with TPI 2026 banner & 6 Area cards)
      setActiveTab('beranda');
    }
  }, []);

  const handleUnauthorized = useCallback(() => {
    setAuthToken(null);
    setUser(null);
  }, []);

  const handleLogout = useCallback(() => {
    mozaigApi.logout().catch(() => {
      // Ignore network error during logout; always clear client memory token
    });
    setAuthToken(null);
    setUser(null);
  }, []);

  const handleOpenAreaAssessment = useCallback(
    (areaCode: AreaCode, quarter?: QuarterCode) => {
      if (user?.role === 'ketua_tim') {
        setAdminAreaCode(areaCode);
      }
      if (quarter) {
        setAssessmentQuarter(quarter);
      }
      setActiveTab('assessment');
    },
    [user?.role]
  );

  if (!user) {
    return <LoginView onLoginSuccess={handleLoginSuccess} />;
  }

  // Always lock coordinator to their own areaCode
  const effectiveAreaCode: AreaCode =
    user.role === 'koordinator' ? (user.areaCode as AreaCode) : adminAreaCode;

  return (
    <AppShell
      user={user}
      activeTab={activeTab}
      onChangeTab={setActiveTab}
      onLogout={handleLogout}
    >
      {activeTab === 'beranda' && (
        <BerandaView
          user={user}
          activeQuarter={assessmentQuarter}
          onOpenAreaAssessment={handleOpenAreaAssessment}
          onOpenDashboard={() => setActiveTab('dashboard')}
          onOpenKalender={() => setActiveTab('kalender')}
          onUnauthorized={handleUnauthorized}
        />
      )}

      {activeTab === 'assessment' && (
        <SelfAssessmentView
          user={user}
          selectedAreaCode={effectiveAreaCode}
          onSelectAreaCode={setAdminAreaCode}
          quarterCode={assessmentQuarter}
          onChangeQuarterCode={setAssessmentQuarter}
          onUnauthorized={handleUnauthorized}
        />
      )}

      {activeTab === 'dashboard' && (
        <DashboardView
          user={user}
          quarterFilter={dashboardQuarterFilter}
          onChangeQuarterFilter={setDashboardQuarterFilter}
          onOpenAreaAssessment={handleOpenAreaAssessment}
          onOpenReminders={() => setActiveTab('kalender')}
          onUnauthorized={handleUnauthorized}
        />
      )}

      {(activeTab === 'laporan' || activeTab === 'kalender') && (
        <ReportsRemindersView
          user={user}
          mode={activeTab}
          onSwitchMode={(nextMode) => setActiveTab(nextMode)}
          onUnauthorized={handleUnauthorized}
        />
      )}

      {activeTab === 'settings' && (
        <SettingsView user={user} onUnauthorized={handleUnauthorized} />
      )}
    </AppShell>
  );
}
