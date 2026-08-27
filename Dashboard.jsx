import React from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  DollarSign, 
  Building, 
  AlertTriangle,
  Zap,
  CheckCircle2,
  Calendar,
  AlertCircle
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import MetricCard from '../components/MetricCard';
import firebaseService from '../services/firebaseService';

export default function Dashboard({ 
  meters, 
  alerts, 
  settings, 
  setCurrentPage, 
  setSelectedRoomId 
}) {
  const roomsArray = Object.values(meters);
  const activeAlerts = alerts.filter(a => a.status === 'Active');

  // --- Calculations ---
  // Total daily usage
  const totalDailyUsage = roomsArray.reduce((sum, r) => sum + r.dailyUsage, 0);
  // Total monthly usage
  const totalMonthlyUsage = roomsArray.reduce((sum, r) => sum + r.monthlyUsage, 0);
  // Total estimated cost
  const estimatedCost = totalMonthlyUsage * settings.electricityRate;

  // Highest consuming room (based on daily usage)
  const highestRoom = roomsArray.length > 0 
    ? roomsArray.reduce((max, r) => r.dailyUsage > max.dailyUsage ? r : max, roomsArray[0])
    : null;

  // Lowest consuming room (based on daily usage)
  const lowestRoom = roomsArray.length > 0 
    ? roomsArray.reduce((min, r) => r.dailyUsage < min.dailyUsage ? r : min, roomsArray[0])
    : null;

  // Aggregate hourly history for all rooms (sum corresponding hours)
  const aggregateHourlyData = () => {
    if (roomsArray.length === 0) return [];
    
    // We assume all rooms have the same length of history (24 hours)
    const dataPointsCount = roomsArray[0].historyHourly.length;
    const hourlyData = [];

    for (let i = 0; i < dataPointsCount; i++) {
      let sum = 0;
      roomsArray.forEach(room => {
        sum += room.historyHourly[i] || 0;
      });
      
      const hourLabel = `${(new Date().getHours() - (dataPointsCount - 1 - i) + 24) % 24}:00`;
      hourlyData.push({
        time: hourLabel,
        consumption: parseFloat(sum.toFixed(1))
      });
    }
    return hourlyData;
  };

  const chartData = aggregateHourlyData();

  const handleResolve = (alertId) => {
    firebaseService.resolveAlert(alertId);
  };

  const handleRoomClick = (roomId) => {
    setSelectedRoomId(roomId);
    setCurrentPage('room-details');
  };

  return (
    <div className="space-y-6">
      {/* Dynamic Summary Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Energy Today"
          value={`${totalDailyUsage.toLocaleString(undefined, { maximumFractionDigits: 1 })} kWh`}
          icon={Activity}
          trend="-2.4%"
          trendType="down"
          trendLabel="vs yesterday average"
          color="teal"
        />
        <MetricCard
          title="Energy This Month"
          value={`${totalMonthlyUsage.toLocaleString(undefined, { maximumFractionDigits: 1 })} kWh`}
          icon={Zap}
          trend="+4.8%"
          trendType="up"
          trendLabel="vs last month same period"
          color="indigo"
        />
        <MetricCard
          title="Estimated Cost"
          value={`$${estimatedCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          icon={DollarSign}
          trendLabel={`Rate: $${settings.electricityRate}/kWh`}
          trend="Flat Rate"
          trendType="neutral"
          color="amber"
        />
        <MetricCard
          title="Active Alerts"
          value={`${activeAlerts.length}`}
          icon={AlertTriangle}
          trend={activeAlerts.length > 0 ? "Requires Attention" : "All Clear"}
          trendType={activeAlerts.length > 0 ? "up" : "down"}
          trendLabel={activeAlerts.length > 0 ? "unresolved alerts" : "no critical load risks"}
          color={activeAlerts.length > 0 ? "rose" : "slate"}
          onClick={() => setCurrentPage('alerts')}
        />
      </div>

      {/* Grid: Extreme Usage Rooms */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {highestRoom && (
          <div 
            onClick={() => handleRoomClick(highestRoom.id)}
            className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4.5 shadow-xs cursor-pointer hover:border-rose-300 hover:shadow-xs transition-all"
          >
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-rose-50 p-2.5 text-rose-600">
                <TrendingUp size={20} />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase">Highest Consuming Room</p>
                <h4 className="font-extrabold text-slate-900">Room {highestRoom.room} ({highestRoom.block})</h4>
              </div>
            </div>
            <div className="text-right">
              <span className="text-sm font-extrabold text-rose-600">{highestRoom.dailyUsage.toFixed(1)} kWh</span>
              <p className="text-[10px] text-slate-400">used today</p>
            </div>
          </div>
        )}

        {lowestRoom && (
          <div 
            onClick={() => handleRoomClick(lowestRoom.id)}
            className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4.5 shadow-xs cursor-pointer hover:border-teal-300 hover:shadow-xs transition-all"
          >
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-teal-500/10 p-2.5 text-teal-600">
                <TrendingDown size={20} />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase">Lowest Consuming Room</p>
                <h4 className="font-extrabold text-slate-900">Room {lowestRoom.room} ({lowestRoom.block})</h4>
              </div>
            </div>
            <div className="text-right">
              <span className="text-sm font-extrabold text-teal-600">{lowestRoom.dailyUsage.toFixed(1)} kWh</span>
              <p className="text-[10px] text-slate-400">used today</p>
            </div>
          </div>
        )}
      </div>

      {/* Main Content Layout: Chart on Left, Alerts List on Right */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Real-time Grid Graph */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-2">
          <div className="flex flex-col justify-between gap-2 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
            <div>
              <h3 className="font-bold text-slate-800">Total Hostel Load (Last 24 Hours)</h3>
              <p className="text-xs text-slate-500">Aggregated real-time smart meter readings</p>
            </div>
            <div className="flex items-center gap-1.5 rounded-lg bg-slate-50 border border-slate-200 px-2.5 py-1 text-xs text-slate-600">
              <Calendar size={13} />
              <span>Real-time Grid Tracking</span>
            </div>
          </div>
          
          <div className="mt-6 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorCons" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#14b8a6" stopOpacity={0.01}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="time" 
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
                  label={{ value: 'Consumption (kWh)', angle: -90, position: 'insideLeft', offset: 10, style: { fill: '#94a3b8', fontSize: 10, fontWeight: 500 } }}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', border: 'none', color: '#f8fafc' }}
                  labelStyle={{ fontWeight: 'bold', fontSize: '11px', color: '#2dd4bf' }}
                  itemStyle={{ fontSize: '12px' }}
                  formatter={(value) => [`${value} kWh`, 'Total Load']}
                />
                <Area 
                  type="monotone" 
                  dataKey="consumption" 
                  stroke="#14b8a6" 
                  strokeWidth={2.5} 
                  fillOpacity={1} 
                  fill="url(#colorCons)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Real-time Alerts Notification Section */}
        <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h3 className="font-bold text-slate-800">Critical Warnings</h3>
              <p className="text-xs text-slate-500">Unresolved electrical alarms</p>
            </div>
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${activeAlerts.length > 0 ? 'bg-rose-50 text-rose-600 animate-pulse' : 'bg-green-50 text-green-600'}`}>
              {activeAlerts.length} Active
            </span>
          </div>

          <div className="mt-4 flex-1 overflow-y-auto space-y-3.5 max-h-76 pr-1">
            {activeAlerts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center text-slate-400 h-full">
                <CheckCircle2 size={36} className="text-green-500 bg-green-50 rounded-full p-1.5 mb-2" />
                <h4 className="font-bold text-slate-700 text-xs">Hostel Grid Stable</h4>
                <p className="text-[11px] mt-1">No pending warnings or abnormal consumption rates detected.</p>
              </div>
            ) : (
              activeAlerts.map(alert => (
                <div 
                  key={alert.id}
                  className={`flex flex-col rounded-lg border p-3.5 transition-all ${alert.type.includes('Critical') ? 'border-red-100 bg-red-50/30' : 'border-amber-100 bg-amber-50/20'}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex gap-2">
                      <div className={`mt-0.5 rounded-full p-1 ${alert.type.includes('Critical') ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600'}`}>
                        <AlertTriangle size={14} />
                      </div>
                      <div>
                        <button
                          onClick={() => handleRoomClick(alert.roomId)}
                          className="font-bold text-xs text-slate-800 hover:text-teal-600 text-left hover:underline"
                        >
                          Room {alert.room} ({alert.block})
                        </button>
                        <p className="text-[9px] text-slate-400">
                          {new Date(alert.timestamp).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                    <span className={`rounded-full px-1.5 py-0.5 text-[8px] font-extrabold uppercase ${alert.type.includes('Critical') ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
                      {alert.type}
                    </span>
                  </div>

                  <p className="mt-2 text-[11px] leading-relaxed text-slate-600">
                    Load drawing at <span className="font-bold text-slate-800">{alert.reading.toFixed(1)} kWh</span> (threshold: {alert.threshold} kWh).
                  </p>

                  <div className="mt-3 flex items-center justify-end border-t border-slate-100 pt-2.5">
                    <button
                      onClick={() => handleResolve(alert.id)}
                      className="flex items-center gap-1 rounded bg-white hover:bg-slate-50 border border-slate-200 px-2.5 py-1 text-[10px] font-bold text-slate-700 transition-colors shadow-xs"
                    >
                      <CheckCircle2 size={12} className="text-green-500" />
                      Resolve Alert
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
      
      {/* Cloud & Data Sandbox Status Footer */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4.5 text-slate-600 text-xs flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-teal-500 animate-pulse" />
          <span className="font-medium text-slate-700">Sandbox Environment Status:</span>
          <span className="text-slate-500">Generating live room consumption variance. Use "Simulate Readings" to test alerts.</span>
        </div>
        <button
          onClick={() => setCurrentPage('settings')}
          className="text-xs font-bold text-teal-600 hover:underline"
        >
          Adjust Thresholds & Rates &rarr;
        </button>
      </div>
    </div>
  );
}
