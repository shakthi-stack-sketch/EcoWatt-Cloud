import React, { useState } from 'react';
import { 
  Building, 
  MapPin, 
  Activity, 
  DollarSign, 
  Clock, 
  Calendar, 
  AlertTriangle,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  ChevronLeft,
  Zap,
  ShieldAlert,
  ArrowRight
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import firebaseService from '../services/firebaseService';

export default function RoomDetails({ 
  roomId, 
  meters, 
  alerts, 
  settings, 
  setCurrentPage 
}) {
  const [chartView, setChartView] = useState('hourly'); // 'hourly' | 'daily'

  const room = meters[roomId];
  if (!room) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center text-slate-400 bg-white border border-slate-200 rounded-2xl">
        <AlertCircle size={44} className="text-slate-300 mb-3" />
        <h3 className="font-bold text-slate-700">Room Not Found</h3>
        <p className="text-xs">The selected room could not be loaded. Please return to monitoring.</p>
        <button
          onClick={() => setCurrentPage('monitoring')}
          className="mt-4 flex items-center gap-1 text-xs font-bold text-teal-600 hover:underline"
        >
          <ChevronLeft size={16} /> Back to Monitoring
        </button>
      </div>
    );
  }

  const roomAlerts = alerts.filter(a => a.roomId === room.id);
  const activeAlerts = roomAlerts.filter(a => a.status === 'Active');

  const estMonthlyCost = room.monthlyUsage * settings.electricityRate;
  const isAnomaly = room.riskLevel !== 'Normal';

  // --- Prepare Chart Data ---
  const getHourlyChartData = () => {
    // 24 hours
    const currentHour = new Date().getHours();
    return room.historyHourly.map((value, idx) => {
      const hr = (currentHour - (23 - idx) + 24) % 24;
      return {
        label: `${hr}:00`,
        consumption: value
      };
    });
  };

  const getDailyChartData = () => {
    // 30 days
    const today = new Date();
    return room.historyDaily.map((value, idx) => {
      const date = new Date(today);
      date.setDate(today.getDate() - (29 - idx));
      return {
        label: date.toLocaleDateString([], { month: 'short', day: 'numeric' }),
        consumption: value
      };
    });
  };

  const chartData = chartView === 'hourly' ? getHourlyChartData() : getDailyChartData();

  const handleResolveAlert = (alertId) => {
    firebaseService.resolveAlert(alertId);
  };

  // Helper status elements
  const getRiskDetails = () => {
    switch (room.riskLevel) {
      case 'High Risk':
        return {
          bg: 'bg-rose-500/10 border-rose-500/20 text-rose-700',
          badge: 'bg-rose-500 text-white',
          icon: AlertCircle,
          title: 'High Risk Anomaly Flagged'
        };
      case 'Moderate Risk':
        return {
          bg: 'bg-amber-500/10 border-amber-500/20 text-amber-700',
          badge: 'bg-amber-50 text-amber-700 border border-amber-200',
          icon: AlertTriangle,
          title: 'Moderate Risk Anomaly Flagged'
        };
      default:
        return {
          bg: 'bg-green-500/5 border-green-500/10 text-green-700',
          badge: 'bg-green-50 text-green-700 border border-green-200',
          icon: CheckCircle2,
          title: 'Grid Usage Secure'
        };
    }
  };

  const riskStyle = getRiskDetails();
  const RiskIcon = riskStyle.icon;

  return (
    <div className="space-y-6">
      {/* Top navigation breadcrumb */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setCurrentPage('monitoring')}
          className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold px-3.5 py-2 text-xs transition-colors shadow-2xs"
        >
          <ChevronLeft size={15} />
          Back to Monitoring
        </button>
        <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
          <span>Monitoring</span>
          <ArrowRight size={12} />
          <span>{room.block}</span>
          <ArrowRight size={12} />
          <span>{room.floor}</span>
          <ArrowRight size={12} />
          <span className="font-bold text-slate-700">Room {room.room}</span>
        </div>
      </div>

      {/* Main Room Card & Profile Info */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Info Left */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-1 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-black text-slate-800">Room {room.room}</h2>
              <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">{room.block} • {room.floor}</span>
            </div>
            <div className={`rounded-xl p-3 ${room.status === 'Critical' ? 'bg-red-50 text-red-600' : room.status === 'High' ? 'bg-amber-50 text-amber-600' : 'bg-teal-50 text-teal-600'}`}>
              <Zap size={24} className={room.status === 'Critical' ? 'animate-bounce' : ''} />
            </div>
          </div>

          {/* Quick Metrics list */}
          <div className="space-y-3.5 border-t border-slate-100 pt-4.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-slate-500">
                <Activity size={16} />
                <span className="text-xs font-semibold">Current Power Draw</span>
              </div>
              <span className="font-extrabold text-sm text-slate-800">{room.currentUsage.toFixed(2)} kW</span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-slate-500">
                <Clock size={16} />
                <span className="text-xs font-semibold">Consumption Today</span>
              </div>
              <span className="font-extrabold text-sm text-slate-800">{room.dailyUsage.toFixed(1)} kWh</span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-slate-500">
                <Calendar size={16} />
                <span className="text-xs font-semibold">Consumption Month</span>
              </div>
              <span className="font-extrabold text-sm text-slate-800">{room.monthlyUsage.toFixed(1)} kWh</span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-slate-500">
                <DollarSign size={16} />
                <span className="text-xs font-semibold">Est. Monthly Cost</span>
              </div>
              <span className="font-extrabold text-sm text-teal-600">${estMonthlyCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 pt-3.5">
              <div className="flex items-center gap-2 text-slate-500">
                <TrendingUp size={16} />
                <span className="text-xs font-semibold">Historical Average</span>
              </div>
              <div>
                <span className="font-extrabold text-sm text-slate-800">{(room.historicalAverage / 24).toFixed(2)} kWh</span>
                <span className="text-[10px] text-slate-400 block text-right">hourly base</span>
              </div>
            </div>
          </div>
        </div>

        {/* Anomaly Detection and Safety Profile */}
        <div className={`rounded-2xl border p-6 shadow-xs lg:col-span-2 flex flex-col justify-between ${riskStyle.bg}`}>
          <div>
            <div className="flex items-center gap-2 pb-3 border-b border-current/10">
              <RiskIcon size={18} />
              <h3 className="font-bold text-slate-850">{riskStyle.title}</h3>
            </div>
            <p className="mt-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Detection Verdict</p>
            <p className="mt-1 text-sm leading-relaxed text-slate-700 font-medium">
              {room.anomalyReason}
            </p>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 border-t border-current/10 pt-4.5 text-xs">
            <div>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Risk Assessment Index</span>
              <span className={`inline-block font-extrabold rounded-md mt-1.5 px-2.5 py-1 ${room.riskLevel === 'High Risk' ? 'bg-rose-500 text-white animate-pulse' : room.riskLevel === 'Moderate Risk' ? 'bg-amber-500 text-slate-900' : 'bg-green-600 text-white'}`}>
                {room.riskLevel}
              </span>
            </div>
            
            {/* Show Quick alert indicator/resolve if active */}
            {activeAlerts.length > 0 ? (
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <span className="text-xs font-bold text-rose-600 block">Critical Overload Active</span>
                  <span className="text-[10px] text-slate-500">Exceeds load margins.</span>
                </div>
                <button
                  onClick={() => handleResolveAlert(activeAlerts[0].id)}
                  className="rounded-lg bg-teal-500 hover:bg-teal-600 transition-colors text-slate-950 font-bold px-3 py-2 text-xs"
                >
                  Clear Flag & Resolve
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-green-600">
                <CheckCircle2 size={16} />
                <span className="font-semibold text-slate-750">Electrical load margins secure</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Grid: Graph and Alerts Table */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Trend Graph */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h3 className="font-bold text-slate-800">Energy Consumption Trend</h3>
              <p className="text-xs text-slate-500">Historical electricity load performance</p>
            </div>
            
            {/* Toggle Graph */}
            <div className="flex rounded-lg bg-slate-100 p-0.5 border border-slate-200">
              <button
                onClick={() => setChartView('hourly')}
                className={`rounded-md px-3 py-1.5 text-xs font-bold transition-all ${chartView === 'hourly' ? 'bg-white text-slate-800 shadow-2xs' : 'text-slate-500 hover:text-slate-800'}`}
              >
                Hourly (24h)
              </button>
              <button
                onClick={() => setChartView('daily')}
                className={`rounded-md px-3 py-1.5 text-xs font-bold transition-all ${chartView === 'daily' ? 'bg-white text-slate-800 shadow-2xs' : 'text-slate-500 hover:text-slate-800'}`}
              >
                Daily (30d)
              </button>
            </div>
          </div>

          <div className="mt-6 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorConsRoom" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={isAnomaly ? "#f43f5e" : "#14b8a6"} stopOpacity={0.25}/>
                    <stop offset="95%" stopColor={isAnomaly ? "#f43f5e" : "#14b8a6"} stopOpacity={0.01}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="label" 
                  tickLine={false} 
                  axisLine={false} 
                  stroke="#94a3b8" 
                  fontSize={10} 
                />
                <YAxis 
                  tickLine={false} 
                  axisLine={false} 
                  stroke="#94a3b8" 
                  fontSize={10} 
                  label={{ value: 'Usage (kWh)', angle: -90, position: 'insideLeft', offset: 10, style: { fill: '#94a3b8', fontSize: 10 } }}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', border: 'none', color: '#f8fafc' }}
                  labelStyle={{ fontWeight: 'bold', fontSize: '11px', color: isAnomaly ? '#fb7185' : '#2dd4bf' }}
                  itemStyle={{ fontSize: '12px' }}
                  formatter={(value) => [`${value} kWh`, 'Power Load']}
                />
                <Area 
                  type="monotone" 
                  dataKey="consumption" 
                  stroke={isAnomaly ? "#f43f5e" : "#14b8a6"} 
                  strokeWidth={2} 
                  fillOpacity={1} 
                  fill="url(#colorConsRoom)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Alert History */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col justify-between">
          <div className="border-b border-slate-100 pb-4">
            <h3 className="font-bold text-slate-800">Alert History</h3>
            <p className="text-xs text-slate-500">Historical alarm logs for Room {room.room}</p>
          </div>

          <div className="mt-4 flex-1 overflow-y-auto max-h-64 pr-1 space-y-3">
            {roomAlerts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center text-slate-400 h-full">
                <CheckCircle2 size={30} className="text-green-500 bg-green-50 rounded-full p-1.5 mb-2" />
                <h4 className="font-bold text-slate-700 text-xs">No Incidents</h4>
                <p className="text-[10px] mt-0.5">This room has no recorded overload events.</p>
              </div>
            ) : (
              roomAlerts.map(alert => (
                <div 
                  key={alert.id}
                  className={`rounded-lg border p-3 text-xs flex flex-col gap-1.5 ${alert.status === 'Active' ? 'border-red-200 bg-red-50/20' : 'border-slate-150 bg-slate-50/50'}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800">
                      {new Date(alert.timestamp).toLocaleDateString()}
                    </span>
                    <span className={`rounded-full px-1.5 py-0.2 text-[8px] font-extrabold uppercase ${alert.status === 'Active' ? 'bg-rose-500 text-white animate-pulse' : 'bg-slate-200 text-slate-600'}`}>
                      {alert.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600">
                    <span className="font-semibold text-slate-700">{alert.type}:</span> Read {alert.reading.toFixed(1)} kWh load (threshold {alert.threshold} kWh).
                  </p>
                  
                  {alert.status === 'Resolved' && (
                    <p className="text-[9px] text-slate-400 border-t border-slate-200/65 pt-1 mt-1 font-medium">
                      Resolved {new Date(alert.resolvedAt).toLocaleTimeString()} by {alert.resolvedBy}
                    </p>
                  )}

                  {alert.status === 'Active' && (
                    <button
                      onClick={() => handleResolveAlert(alert.id)}
                      className="mt-1 self-end font-bold text-[10px] text-teal-600 hover:text-teal-700 hover:underline"
                    >
                      Resolve Now &rarr;
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
