import React, { useState } from 'react';
import { LanguageProvider } from './context/LanguageContext';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { PledgeModal } from './components/PledgeModal';

// Essential Pages
import { HomePage } from './pages/HomePage';
import { OrgansPage } from './pages/OrgansPage';
import { BoneMarrowPage } from './pages/BoneMarrowPage';
import { QuizPage } from './pages/QuizPage';
import { VolunteerDashboard } from './pages/VolunteerDashboard';
import { CertificatesPage } from './pages/CertificatesPage';
import { AccountPage } from './pages/AccountPage';
import { HospitalAdminDashboard } from './pages/HospitalAdminDashboard';
import { AdminDashboard } from './pages/AdminDashboard';

export const AppContent: React.FC = () => {
  const getInitialTab = (): string => {
    const path = window.location.pathname
      .replace(/^\/+|\/+$/g, '')
      .split('/')[0]
      .toLowerCase();
    const tabMap: Record<string, string> = {
      'types-of-donation': 'organs',
      'myths': 'quiz',
      'missions': 'volunteer',
      'certificates': 'certificates',
      'volunteer-dashboard': 'volunteer',
      'bone-marrow-awareness': 'bone-marrow',
      'bone-marrow': 'bone-marrow',
      'hospital': 'hospital-admin',
      'hospital-portal': 'hospital-admin',
      'hospital-dashboard': 'hospital-admin'
    };

    if (tabMap[path]) return tabMap[path];

    const validTabs = [
      'home', 'organs', 'bone-marrow', 'quiz', 'volunteer', 'certificates', 'account', 'hospital-admin', 'admin-dashboard'
    ];
    return validTabs.includes(path) ? path : 'home';
  };

  const [activeTab, setActiveTabState] = useState(getInitialTab);
  const [isPledgeModalOpen, setIsPledgeModalOpen] = useState(false);

  const setActiveTab = (tab: string) => {
    setActiveTabState(tab);
    const targetPath = tab === 'home' ? '/' : tab === 'bone-marrow' ? '/bone-marrow-awareness' : `/${tab}`;
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  React.useEffect(() => {
    const handlePopState = () => {
      setActiveTabState(getInitialTab());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const renderActivePage = () => {
    switch (activeTab) {
      case 'home':
        return (
          <HomePage 
            setActiveTab={setActiveTab} 
            openPledgeModal={() => setIsPledgeModalOpen(true)} 
          />
        );
      case 'organs':
        return (
          <OrgansPage 
            openPledgeModal={() => setIsPledgeModalOpen(true)} 
          />
        );
      case 'bone-marrow':
        return (
          <BoneMarrowPage 
            openPledgeModal={() => setIsPledgeModalOpen(true)}
            setActiveTab={setActiveTab}
          />
        );
      case 'quiz':
        return (
          <QuizPage 
            setActiveTab={setActiveTab} 
            openPledgeModal={() => setIsPledgeModalOpen(true)} 
          />
        );
      case 'volunteer':
        return (
          <VolunteerDashboard 
            setActiveTab={setActiveTab} 
            openPledgeModal={() => setIsPledgeModalOpen(true)} 
          />
        );
      case 'certificates':
        return (
          <CertificatesPage 
            setActiveTab={setActiveTab} 
          />
        );
      case 'account':
        return (
          <AccountPage 
            setActiveTab={setActiveTab} 
            openPledgeModal={() => setIsPledgeModalOpen(true)} 
          />
        );
      case 'hospital-admin':
        return <HospitalAdminDashboard />;
      case 'admin-dashboard':
        return <AdminDashboard />;
      default:
        return (
          <HomePage 
            setActiveTab={setActiveTab} 
            openPledgeModal={() => setIsPledgeModalOpen(true)} 
          />
        );
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        openPledgeModal={() => setIsPledgeModalOpen(true)} 
      />

      <main style={{ flexGrow: 1 }}>
        {renderActivePage()}
      </main>

      <Footer 
        setActiveTab={setActiveTab} 
        openPledgeModal={() => setIsPledgeModalOpen(true)} 
      />

      {/* Global Awareness Pledge Modal */}
      <PledgeModal 
        isOpen={isPledgeModalOpen} 
        onClose={() => setIsPledgeModalOpen(false)} 
        onPledgeRecorded={() => {
          // Re-sync pledge state across views
        }}
      />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <LanguageProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </LanguageProvider>
  );
};

export default App;
