import React, { useState, useRef, useEffect } from 'react';
import { 
  Menu, 
  Bell, 
  RefreshCw, 
  Check, 
  AlertTriangle,
  Play,
  Pause,
  Database
} from 'lucide-react';
import firebaseService from '../services/firebaseService';

export default function Navbar({ 
  currentPage, 
  setSidebarOpen, 
  alerts, 
  settings, 
  setCurrentPage, 
  setSelectedRoomId 
}) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [simulating, setSimulating] = useState(false);
  const dropdownRef = useRef(null);
  
  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const activeAlerts = alerts.filter(a => a.status === 'Active');
  
  const handleSimulateTick = () => {
    setSimulating(true);
    firebaseService.generateDataTick();
    setTimeout(() => setSimulating(false), 600);
  };

  const handleAlertClick = (alert) => {
    setSelectedRoomId(alert.roomId);
    setCurrentPage('room-details');
    setShowNotifications(false);
  };

  const pageTitles = {
    dashboard: 'Admin Dashboard',
    monitoring: 'Electricity Monitoring',
    analytics: 'Consumption Analytics',
    alerts: 'Anomaly Alerts Management',
    reports: 'Hostel Monthly Reports',
    settings: 'System Configuration',
    'room-details': 'Room Energy Analytics'
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white px-6 shadow-sm">
      {/* Left side: Menu toggle & Page Title */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => setSidebarOpen(true)}
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700 lg:hidden"
        >
          <Menu size={22} />
        </button>
        <div>
          <h2 className="text-xl font-bold text-slate-800 leading-tight">
            {pageTitles[currentPage] || 'EcoWatt Cloud'}
          </h2>
          <p className="hidden text-xs text-slate-500 sm:block">
            Smart Hostel Grid Monitoring System
          </p>
        </div>
      </div>

      {/* Right side: Simulation, Cloud Status, Alerts Dropdown */}
      <div className="flex items-center gap-3">
        {/* Real-time Cloud Connection Indicator */}
        <div className="hidden items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700 md:flex border border-teal-100">
          <Database size={13} className="text-teal-600 animate-pulse" />
          <span>Real-time DB Connection</span>
        </div>

        {/* Generate Data Button */}
        <button
          onClick={handleSimulateTick}
          disabled={simulating}
          className="flex items-center gap-2 rounded-lg bg-teal-500 hover:bg-teal-600 active:scale-95 transition-all text-slate-950 font-bold px-3 py-2 text-xs shadow-xs disabled:opacity-70"
          title="Manually simulate a new smart meter reading cycle"
        >
          <RefreshCw size={13} className={simulating ? 'animate-spin' : ''} />
          <span className="hidden sm:inline">Simulate Readings</span>
        </button>

        {/* Simulator Status Badge */}
        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
          <div className={`h-2 w-2 rounded-full mx-1.5 ${settings.isSimulationActive ? 'bg-green-500 animate-pulse' : 'bg-amber-500'}`} />
          <span className="text-[10px] font-medium text-slate-600 pr-2 hidden sm:inline">
            {settings.isSimulationActive ? `Sim Active (${settings.simulatorSpeed}s)` : 'Sim Paused'}
          </span>
        </div>

        {/* Alerts Notification Bell */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-800 transition-colors"
          >
            <Bell size={20} />
            {activeAlerts.length > 0 && (
              <span className="absolute top-1 right-1 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white ring-2 ring-white">
                {activeAlerts.length}
              </span>
            )}
          </button>

          {/* Notifications Dropdown Panel */}
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-200 bg-white py-2 shadow-lg ring-1 ring-black/5 z-50">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 pb-2">
                <span className="font-bold text-sm text-slate-800">Recent Alerts</span>
                <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-600">
                  {activeAlerts.length} Active
                </span>
              </div>
              <div className="max-h-64 overflow-y-auto">
                {activeAlerts.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-6 text-center text-slate-400">
                    <Check className="h-8 w-8 text-green-500 bg-green-50 rounded-full p-1.5 mb-2" />
                    <p className="text-xs font-semibold text-slate-600">All systems normal</p>
                    <p className="text-[10px]">No active electrical anomalies.</p>
                  </div>
                ) : (
                  activeAlerts.slice(0, 5).map(alert => (
                    <button
                      key={alert.id}
                      onClick={() => handleAlertClick(alert)}
                      className="flex w-full items-start gap-3 border-b border-slate-50 p-3 hover:bg-slate-50 text-left transition-colors"
                    >
                      <div className={`mt-0.5 rounded-full p-1 ${alert.type.includes('Critical') ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-600'}`}>
                        <AlertTriangle size={14} />
                      </div>
                      <div className="flex-1 overflow-hidden">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs text-slate-800">Room {alert.room} ({alert.block})</span>
                          <span className="text-[9px] text-slate-400">
                            {new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 line-clamp-2 mt-0.5">
                          {alert.type}: {alert.reading.toFixed(1)} kWh load drawing currently.
                        </p>
                      </div>
                    </button>
                  ))
                )}
              </div>
              <div className="border-t border-slate-100 px-4 pt-2 text-center">
                <button
                  onClick={() => {
                    setCurrentPage('alerts');
                    setShowNotifications(false);
                  }}
                  className="text-xs font-bold text-teal-600 hover:text-teal-700"
                >
                  View All Alerts ({alerts.length})
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
