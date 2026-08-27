import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Monitoring from './pages/Monitoring';
import RoomDetails from './pages/RoomDetails';
import Alerts from './pages/Alerts';
import Analytics from './pages/Analytics';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import firebaseService from './services/firebaseService';

export default function App() {
  const [user, setUser] = useState(firebaseService.getCurrentUser());
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [selectedRoomId, setSelectedRoomId] = useState(null);

  // Live Firebase/Mock Snapshot states
  const [meters, setMeters] = useState({});
  const [alerts, setAlerts] = useState([]);
  const [settings, setSettings] = useState({});

  // Subscribe to Firestore/Mock updates
  useEffect(() => {
    const unsubscribe = firebaseService.subscribeToMeters((snapshot) => {
      setMeters(snapshot.meters);
      setAlerts(snapshot.alerts);
      setSettings(snapshot.settings);
    });

    return () => unsubscribe();
  }, []);

  const handleLoginSuccess = (authenticatedUser) => {
    setUser(authenticatedUser);
    setCurrentPage('dashboard');
  };

  const handleLogout = async () => {
    await firebaseService.logout();
    setUser(null);
    setSelectedRoomId(null);
  };

  // If user is not authenticated, render Login Page
  if (!user) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  // View Router dispatcher
  const renderActivePage = () => {
    switch (currentPage) {
      case 'dashboard':
        return (
          <Dashboard
            meters={meters}
            alerts={alerts}
            settings={settings}
            setCurrentPage={setCurrentPage}
            setSelectedRoomId={setSelectedRoomId}
          />
        );
      case 'monitoring':
        return (
          <Monitoring
            meters={meters}
            settings={settings}
            setCurrentPage={setCurrentPage}
            setSelectedRoomId={setSelectedRoomId}
          />
        );
      case 'room-details':
        return (
          <RoomDetails
            roomId={selectedRoomId}
            meters={meters}
            alerts={alerts}
            settings={settings}
            setCurrentPage={setCurrentPage}
          />
        );
      case 'alerts':
        return (
          <Alerts
            alerts={alerts}
            setCurrentPage={setCurrentPage}
            setSelectedRoomId={setSelectedRoomId}
          />
        );
      case 'analytics':
        return <Analytics meters={meters} />;
      case 'reports':
        return (
          <Reports
            meters={meters}
            alerts={alerts}
            settings={settings}
          />
        );
      case 'settings':
        return <Settings settings={settings} />;
      default:
        return (
          <div className="py-20 text-center text-slate-500 bg-white rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="text-base font-bold">Route not found</h3>
            <button
              onClick={() => setCurrentPage('dashboard')}
              className="mt-3 rounded-lg bg-teal-500 hover:bg-teal-600 px-4 py-2 text-xs font-bold text-slate-950 shadow-xs transition-all"
            >
              Return Home
            </button>
          </div>
        );
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50 font-sans text-slate-805 antialiased selection:bg-teal-200/50">
      {/* Sidebar Navigation */}
      <Sidebar
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
        onLogout={handleLogout}
      />

      {/* Main Workspace Frame */}
      <div className="flex flex-1 flex-col overflow-hidden relative">
        {/* Top Header Navbar */}
        <Navbar
          currentPage={currentPage}
          setSidebarOpen={setSidebarOpen}
          alerts={alerts}
          settings={settings}
          setCurrentPage={setCurrentPage}
          setSelectedRoomId={setSelectedRoomId}
        />

        {/* Content container */}
        <main className="flex-1 overflow-y-auto px-6 py-8">
          <div className="mx-auto max-w-7xl">
            {renderActivePage()}
          </div>
        </main>
      </div>
    </div>
  );
}
