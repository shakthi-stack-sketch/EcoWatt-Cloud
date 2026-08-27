import React from 'react';
import { 
  LayoutDashboard, 
  Activity, 
  BarChart3, 
  AlertTriangle, 
  FileText, 
  Settings as SettingsIcon, 
  LogOut, 
  Zap, 
  X 
} from 'lucide-react';

export default function Sidebar({ currentPage, setCurrentPage, isOpen, setIsOpen, onLogout }) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'monitoring', label: 'Monitoring', icon: Activity },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'alerts', label: 'Alerts', icon: AlertTriangle },
    { id: 'reports', label: 'Reports', icon: FileText },
    { id: 'settings', label: 'Settings', icon: SettingsIcon },
  ];

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs transition-opacity lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside className={`
        fixed bottom-0 top-0 left-0 z-50 flex w-64 flex-col bg-slate-900 text-slate-100 transition-transform duration-300 ease-in-out
        lg:static lg:translate-x-0
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-slate-800 px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-500 text-slate-950 font-bold">
              <Zap size={20} className="fill-current text-slate-950" />
            </div>
            <div>
              <h1 className="font-bold text-base tracking-tight text-white leading-none">EcoWatt Cloud</h1>
              <span className="text-[10px] text-teal-400 font-semibold tracking-wider uppercase">Smart Hostel Power</span>
            </div>
          </div>
          <button 
            onClick={() => setIsOpen(false)}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 space-y-1.5 px-4 py-6">
          {menuItems.map(item => {
            const Icon = item.icon;
            const isActive = currentPage === item.id || (item.id === 'monitoring' && currentPage === 'room-details');
            return (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentPage(item.id);
                  setIsOpen(false); // Close sidebar on mobile
                }}
                className={`
                  flex w-full items-center gap-3.5 rounded-lg px-4 py-3 text-sm font-medium transition-all duration-200
                  ${isActive 
                    ? 'bg-teal-500 text-slate-950 shadow-md shadow-teal-500/20 font-semibold' 
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'}
                `}
              >
                <Icon size={18} className={isActive ? 'text-slate-950' : 'text-slate-400 group-hover:text-slate-100'} />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Footer (Admin & Logout) */}
        <div className="border-t border-slate-800 p-4">
          <div className="flex items-center gap-3 rounded-lg bg-slate-800/40 p-3 mb-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-700 font-semibold text-teal-400">
              AD
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-white truncate">Hostel Admin</p>
              <p className="text-[10px] text-slate-400 truncate">admin@ecowatt.com</p>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-lg px-4 py-2.5 text-xs font-medium text-red-400 transition-colors hover:bg-red-500/10 hover:text-red-300"
          >
            <LogOut size={16} />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
