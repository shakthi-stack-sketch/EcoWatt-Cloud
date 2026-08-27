import React, { useState } from 'react';
import { 
  Settings as SettingsIcon, 
  Coins, 
  Sliders, 
  Play, 
  Pause, 
  RotateCcw, 
  Database,
  CheckCircle,
  HelpCircle,
  CloudLightning,
  AlertCircle
} from 'lucide-react';
import firebaseService from '../services/firebaseService';

export default function Settings({ settings }) {
  const [rate, setRate] = useState(settings.electricityRate);
  const [warning, setWarning] = useState(settings.warningThreshold);
  const [critical, setCritical] = useState(settings.criticalThreshold);
  const [speed, setSpeed] = useState(settings.simulatorSpeed);
  const [isActive, setIsActive] = useState(settings.isSimulationActive);
  const [fbMode, setFbMode] = useState(settings.firebaseMode);
  
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    firebaseService.updateSettings({
      electricityRate: parseFloat(rate),
      warningThreshold: parseFloat(warning),
      criticalThreshold: parseFloat(critical),
      simulatorSpeed: parseInt(speed),
      isSimulationActive: isActive,
      firebaseMode: fbMode
    });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
  };

  const handleReset = () => {
    if (window.confirm("Are you sure you want to restore the default settings and clear all simulated histories?")) {
      firebaseService.resetDatabase();
      // Reload states from reset service
      const freshSettings = firebaseService.settings;
      setRate(freshSettings.electricityRate);
      setWarning(freshSettings.warningThreshold);
      setCritical(freshSettings.criticalThreshold);
      setSpeed(freshSettings.simulatorSpeed);
      setIsActive(freshSettings.isSimulationActive);
      setFbMode(freshSettings.firebaseMode);
      
      setResetSuccess(true);
      setTimeout(() => setResetSuccess(false), 2500);
    }
  };

  const dbStatus = firebaseService.getFirebaseStatus();

  return (
    <div className="space-y-6">
      {/* Save / Reset Toast Alerts */}
      {saveSuccess && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2 rounded-lg bg-green-50 border border-green-200 px-4 py-3 text-xs font-bold text-green-700 shadow-md">
          <CheckCircle size={15} />
          Settings Saved & Applied in Real-Time!
        </div>
      )}

      {resetSuccess && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2 rounded-lg bg-teal-50 border border-teal-200 px-4 py-3 text-xs font-bold text-teal-700 shadow-md">
          <RotateCcw size={15} className="animate-spin" />
          Database reset to factory seeds successfully!
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Settings Form Column */}
        <form onSubmit={handleSave} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-2 space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h3 className="font-bold text-slate-800">Grid Parameter Settings</h3>
            <p className="text-xs text-slate-500">Configure electricity tariffs, thresholds, and data generator</p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {/* Tariff unit rate */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                <Coins size={14} className="text-amber-500" />
                Electricity Unit Rate ($/kWh)
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={rate}
                onChange={(e) => setRate(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3.5 py-2 text-xs font-semibold text-slate-800 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-500 transition-all"
              />
            </div>

            {/* Simulation speed */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                <Sliders size={14} className="text-teal-500" />
                Smart Meter Tick Rate (seconds)
              </label>
              <input
                type="number"
                step="1"
                min="2"
                max="120"
                required
                value={speed}
                onChange={(e) => setSpeed(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3.5 py-2 text-xs font-semibold text-slate-800 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-500 transition-all"
              />
              <span className="text-[10px] text-slate-400 mt-1 block">Time delay between automatic meter readings.</span>
            </div>

            {/* Warning Threshold */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                <AlertCircle size={14} className="text-amber-500" />
                Warning Alert Threshold (kWh)
              </label>
              <input
                type="number"
                step="0.5"
                min="1"
                required
                value={warning}
                onChange={(e) => setWarning(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3.5 py-2 text-xs font-semibold text-slate-800 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-500 transition-all"
              />
            </div>

            {/* Critical Threshold */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                <AlertCircle size={14} className="text-rose-500" />
                Critical Alert Threshold (kWh)
              </label>
              <input
                type="number"
                step="0.5"
                min="1"
                required
                value={critical}
                onChange={(e) => setCritical(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3.5 py-2 text-xs font-semibold text-slate-800 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-500 transition-all"
              />
            </div>
          </div>

          {/* Toggle simulator cycle active */}
          <div className="flex items-center justify-between border-t border-slate-100 pt-5">
            <div>
              <span className="text-xs font-bold text-slate-700 block">Automatic Smart Meter Simulator</span>
              <span className="text-[10px] text-slate-400">Generate periodic fluctuation load data in the background</span>
            </div>
            
            <div className="flex rounded-lg bg-slate-100 p-0.5 border border-slate-200">
              <button
                type="button"
                onClick={() => setIsActive(true)}
                className={`flex items-center gap-1 rounded-md px-3.5 py-1.5 text-xs font-bold transition-all ${isActive ? 'bg-white text-green-700 shadow-2xs' : 'text-slate-500'}`}
              >
                <Play size={12} className="fill-current" />
                Running
              </button>
              <button
                type="button"
                onClick={() => setIsActive(false)}
                className={`flex items-center gap-1 rounded-md px-3.5 py-1.5 text-xs font-bold transition-all ${!isActive ? 'bg-white text-amber-700 shadow-2xs' : 'text-slate-500'}`}
              >
                <Pause size={12} className="fill-current" />
                Paused
              </button>
            </div>
          </div>

          {/* Save buttons */}
          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-5">
            <button
              type="submit"
              className="rounded-lg bg-teal-500 hover:bg-teal-600 active:scale-95 text-slate-950 font-bold px-5 py-2.5 text-xs transition-all shadow-xs"
            >
              Save Configuration
            </button>
          </div>
        </form>

        {/* Database Status, Reset, and Firebase instruction info */}
        <div className="space-y-6">
          {/* Cloud Integration Status Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
            <div className="border-b border-slate-100 pb-3 flex items-center gap-2">
              <Database size={16} className="text-teal-600" />
              <h3 className="font-bold text-slate-800">Database Connection</h3>
            </div>

            <div className="space-y-3.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500 font-semibold">Active Backend:</span>
                <span className="font-bold text-slate-800">{dbStatus.mode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-semibold">Cloud Sync Status:</span>
                <span className="font-bold text-green-600 flex items-center gap-1">
                  <div className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
                  Synced (Local Cache)
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-semibold">Server Host:</span>
                <span className="font-bold text-slate-600 font-mono">{dbStatus.host}</span>
              </div>
            </div>

            {/* Toggle Firebase Mode simulator */}
            <div className="border-t border-slate-100 pt-4 text-xs">
              <label className="flex items-center gap-2 font-bold text-slate-700 cursor-pointer">
                <input 
                  type="checkbox"
                  checked={fbMode}
                  onChange={(e) => setFbMode(e.target.checked)}
                  className="rounded border-slate-350 text-teal-600 focus:ring-teal-500 h-4 w-4"
                />
                Enable Firebase Mode
              </label>
              <p className="text-[10px] text-slate-400 mt-1.5">
                Simulates bridging connection to production-ready Cloud Firestore DB.
              </p>
            </div>
          </div>

          {/* Reset sandbox database Card */}
          <div className="rounded-2xl border border-rose-200 bg-rose-50/20 p-6 shadow-xs space-y-4">
            <div>
              <h3 className="font-bold text-rose-800 flex items-center gap-2">
                <RotateCcw size={16} />
                System Maintenance
              </h3>
              <p className="text-[11px] text-slate-500 mt-1">
                Use these tools to wipe and clear local database states to present a clean demo from scratch.
              </p>
            </div>

            <button
              onClick={handleReset}
              className="w-full flex items-center justify-center gap-2 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 px-4 py-2.5 text-xs font-bold text-rose-600 transition-all active:scale-95"
            >
              Reset Sandboxed Data
            </button>
          </div>

          {/* Cloud Computing Student Notes */}
          <div className="rounded-2xl border border-slate-200 bg-slate-900 text-slate-100 p-6 shadow-xs space-y-3.5">
            <h4 className="text-xs font-bold text-teal-400 uppercase tracking-widest flex items-center gap-1.5">
              <CloudLightning size={14} />
              Cloud Ready Notes
            </h4>
            <p className="text-[11px] leading-relaxed text-slate-400 font-medium">
              This application separates its data layer inside <code className="text-slate-300 font-bold bg-slate-800 px-1 py-0.5 rounded">src/services/firebaseService.js</code>. 
            </p>
            <p className="text-[11px] leading-relaxed text-slate-400 font-medium">
              To wire real smart meters, replace the simulation hooks with an IoT gateway like AWS IoT Core or Firebase RTDB, publishing meter measurements directly to Firestore collections.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
