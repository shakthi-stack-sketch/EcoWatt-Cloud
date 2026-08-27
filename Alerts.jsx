import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, AlertCircle, Clock, Trash2, Search, Filter, ShieldAlert } from 'lucide-react';
import firebaseService from '../services/firebaseService';

export default function Alerts({ 
  alerts, 
  setCurrentPage, 
  setSelectedRoomId 
}) {
  const [statusFilter, setStatusFilter] = useState('All');
  const [blockFilter, setBlockFilter] = useState('All');

  // --- Filtering ---
  const filteredAlerts = alerts.filter(alert => {
    const matchesStatus = statusFilter === 'All' || alert.status === statusFilter;
    const matchesBlock = blockFilter === 'All' || alert.block === blockFilter;
    return matchesStatus && matchesBlock;
  });

  const handleResolve = (alertId) => {
    firebaseService.resolveAlert(alertId);
  };

  const handleRoomClick = (roomId) => {
    setSelectedRoomId(roomId);
    setCurrentPage('room-details');
  };

  const activeAlertsCount = alerts.filter(a => a.status === 'Active').length;

  return (
    <div className="space-y-6">
      {/* Overview stats & Filtering control panel */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-4">
        {/* Status quick cards */}
        <div className="rounded-xl border border-slate-200 bg-white p-4.5 shadow-2xs flex items-center gap-3">
          <div className="rounded-lg bg-rose-50 p-2 text-rose-600">
            <AlertCircle size={20} />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Active Alerts</span>
            <span className="text-lg font-black text-slate-800">{activeAlertsCount}</span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4.5 shadow-2xs flex items-center gap-3">
          <div className="rounded-lg bg-green-50 p-2 text-green-600">
            <CheckCircle2 size={20} />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Resolved Alerts</span>
            <span className="text-lg font-black text-slate-800">{alerts.length - activeAlertsCount}</span>
          </div>
        </div>

        {/* Filter controls */}
        <div className="md:col-span-2 rounded-xl border border-slate-200 bg-white p-4 shadow-2xs grid grid-cols-2 gap-3 items-center">
          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full appearance-none rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs font-semibold text-slate-700 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-500 transition-all"
            >
              <option value="All">All Alert States</option>
              <option value="Active">Active Warnings</option>
              <option value="Resolved">Resolved Incidents</option>
            </select>
          </div>
          <div>
            <select
              value={blockFilter}
              onChange={(e) => setBlockFilter(e.target.value)}
              className="w-full appearance-none rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs font-semibold text-slate-700 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-500 transition-all"
            >
              <option value="All">All Hostel Blocks</option>
              <option value="Block A">Block A</option>
              <option value="Block B">Block B</option>
            </select>
          </div>
        </div>
      </div>

      {/* Alerts Logs Table List */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="border-b border-slate-100 pb-4">
          <h3 className="font-bold text-slate-800">Anomaly Audit Logs</h3>
          <p className="text-xs text-slate-500">Chronological history of electrical spikes and safety issues</p>
        </div>

        <div className="mt-6 overflow-x-auto">
          {filteredAlerts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center text-slate-400">
              <CheckCircle2 size={40} className="text-green-500 bg-green-50 rounded-full p-2 mb-3" />
              <h4 className="font-bold text-slate-700">No alerts found</h4>
              <p className="text-xs mt-1">There are no warning events matching the filtered conditions.</p>
            </div>
          ) : (
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="p-4">Timestamp</th>
                  <th className="p-4">Location</th>
                  <th className="p-4">Incident Details</th>
                  <th className="p-4 text-right">Value / Limit</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredAlerts.map(alert => {
                  const isActive = alert.status === 'Active';
                  const isCritical = alert.type.includes('Critical');
                  
                  return (
                    <tr 
                      key={alert.id}
                      className={`hover:bg-slate-50/50 transition-colors ${isActive ? (isCritical ? 'bg-red-50/10' : 'bg-amber-50/5') : ''}`}
                    >
                      <td className="p-4 text-slate-500 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <Clock size={13} />
                          <div>
                            <span className="block text-slate-700 font-bold">{new Date(alert.timestamp).toLocaleDateString()}</span>
                            <span className="text-[10px]">{new Date(alert.timestamp).toLocaleTimeString()}</span>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 whitespace-nowrap">
                        <button
                          onClick={() => handleRoomClick(alert.roomId)}
                          className="font-bold text-teal-600 hover:text-teal-700 hover:underline"
                        >
                          Room {alert.room}
                        </button>
                        <span className="text-[10px] text-slate-400 block">{alert.block} • {alert.floor}</span>
                      </td>
                      <td className="p-4 max-w-sm">
                        <span className={`inline-block font-extrabold rounded-md px-1.5 py-0.5 text-[9px] uppercase mb-1.5 ${isCritical ? 'bg-red-50 text-red-600 border border-red-200' : 'bg-amber-50 text-amber-600 border border-amber-200'}`}>
                          {alert.type}
                        </span>
                        <p className="text-[11px] leading-relaxed text-slate-600 font-medium">
                          {alert.description}
                        </p>
                      </td>
                      <td className="p-4 text-right whitespace-nowrap">
                        <span className="font-extrabold text-sm text-slate-800">{alert.reading.toFixed(1)} kWh</span>
                        <span className="text-[10px] text-slate-400 block">Limit: {alert.threshold} kWh</span>
                      </td>
                      <td className="p-4 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-bold ${isActive ? (isCritical ? 'bg-red-50 text-red-600 animate-pulse' : 'bg-amber-50 text-amber-600') : 'bg-slate-100 text-slate-600'}`}>
                          {isActive ? (
                            <>
                              <div className="h-1.5 w-1.5 rounded-full bg-current" />
                              Active Alert
                            </>
                          ) : (
                            'Resolved'
                          )}
                        </span>
                        
                        {!isActive && alert.resolvedAt && (
                          <span className="text-[9px] text-slate-400 block mt-1">
                            Resolved by {alert.resolvedBy}
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-center whitespace-nowrap">
                        {isActive ? (
                          <button
                            onClick={() => handleResolve(alert.id)}
                            className="rounded-lg bg-teal-500 hover:bg-teal-600 active:scale-95 text-slate-950 font-bold px-3 py-1.5 text-[11px] transition-all shadow-2xs"
                          >
                            Resolve Alert
                          </button>
                        ) : (
                          <span className="text-slate-400 font-bold text-[10px] flex items-center justify-center gap-1">
                            <CheckCircle2 size={13} className="text-green-500" />
                            Resolved
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
