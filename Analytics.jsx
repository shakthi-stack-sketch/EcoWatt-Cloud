import React, { useState } from 'react';
import { 
  BarChart, 
  Bar, 
  LineChart, 
  Line, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { Calendar, Filter, BarChart3, TrendingUp, HelpCircle } from 'lucide-react';

export default function Analytics({ meters }) {
  const [timeRange, setTimeRange] = useState('7days'); // '24hours' | '7days' | '30days'
  
  const rooms = Object.values(meters);

  // --- Chart 1: Block-wise comparison ---
  const getBlockWiseData = () => {
    let blockA = 0;
    let blockB = 0;
    rooms.forEach(r => {
      if (r.block === 'Block A') blockA += r.dailyUsage;
      if (r.block === 'Block B') blockB += r.dailyUsage;
    });
    return [
      { name: 'Block A', consumption: parseFloat(blockA.toFixed(1)), color: '#0ea5e9' },
      { name: 'Block B', consumption: parseFloat(blockB.toFixed(1)), color: '#14b8a6' }
    ];
  };

  // --- Chart 2: Room-wise comparison ranking ---
  const getRoomComparisonData = () => {
    return rooms
      .map(r => ({
        room: r.room,
        consumption: parseFloat(r.dailyUsage.toFixed(1)),
        block: r.block
      }))
      .sort((a, b) => b.consumption - a.consumption)
      .slice(0, 10); // top 10 rooms
  };

  // --- Chart 3: Chronological overall history ---
  const getTrendData = () => {
    if (rooms.length === 0) return [];
    
    if (timeRange === '24hours') {
      // 24 hour points
      const currentHour = new Date().getHours();
      const points = [];
      for (let i = 0; i < 24; i++) {
        let sum = 0;
        rooms.forEach(r => {
          sum += r.historyHourly[i] || 0;
        });
        const hr = (currentHour - (23 - i) + 24) % 24;
        points.push({
          name: `${hr}:00`,
          energy: parseFloat(sum.toFixed(1))
        });
      }
      return points;
    } else if (timeRange === '7days') {
      // Last 7 days points (using historyDaily slice)
      const points = [];
      const today = new Date();
      for (let i = 6; i >= 0; i--) {
        let sum = 0;
        rooms.forEach(r => {
          // get index from back of the 30-days history array
          const histIdx = r.historyDaily.length - 1 - i;
          sum += r.historyDaily[histIdx] || 0;
        });
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        points.push({
          name: date.toLocaleDateString([], { weekday: 'short', day: 'numeric' }),
          energy: parseFloat(sum.toFixed(1))
        });
      }
      return points;
    } else {
      // Last 30 days points
      const points = [];
      const today = new Date();
      for (let i = 29; i >= 0; i -= 2) { // sample every 2 days to fit nicely
        let sum = 0;
        rooms.forEach(r => {
          const histIdx = r.historyDaily.length - 1 - i;
          sum += r.historyDaily[histIdx] || 0;
        });
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        points.push({
          name: date.toLocaleDateString([], { month: 'short', day: 'numeric' }),
          energy: parseFloat(sum.toFixed(1))
        });
      }
      return points;
    }
  };

  const blockData = getBlockWiseData();
  const roomData = getRoomComparisonData();
  const trendData = getTrendData();

  return (
    <div className="space-y-6">
      {/* Filtering Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h3 className="font-bold text-slate-800">Advanced Analytics Dashboard</h3>
          <p className="text-xs text-slate-500">Real-time charts, comparisons, and consumption trends</p>
        </div>

        {/* Date Filter selector */}
        <div className="flex items-center gap-2 rounded-lg bg-slate-100 p-1 border border-slate-200">
          <button
            onClick={() => setTimeRange('24hours')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-bold transition-all ${timeRange === '24hours' ? 'bg-white text-slate-800 shadow-2xs' : 'text-slate-500 hover:text-slate-800'}`}
          >
            24 Hours
          </button>
          <button
            onClick={() => setTimeRange('7days')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-bold transition-all ${timeRange === '7days' ? 'bg-white text-slate-800 shadow-2xs' : 'text-slate-500 hover:text-slate-800'}`}
          >
            7 Days
          </button>
          <button
            onClick={() => setTimeRange('30days')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-bold transition-all ${timeRange === '30days' ? 'bg-white text-slate-800 shadow-2xs' : 'text-slate-500 hover:text-slate-800'}`}
          >
            30 Days
          </button>
        </div>
      </div>

      {/* Main Consumption Trend Area Chart */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h3 className="font-bold text-slate-800">Hostel Energy Draw Analysis</h3>
            <p className="text-xs text-slate-500">
              {timeRange === '24hours' && 'Combined hourly load spikes'}
              {timeRange === '7days' && 'Daily load totals over past week'}
              {timeRange === '30days' && 'Daily consumption peaks over past 30 days'}
            </p>
          </div>
          <div className="rounded-lg bg-teal-500/10 p-2 text-teal-600">
            <TrendingUp size={16} />
          </div>
        </div>

        <div className="mt-6 h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendData} margin={{ top: 5, right: 10, left: -15, bottom: 0 }}>
              <defs>
                <linearGradient id="colorAnalyticsCons" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.25}/>
                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.01}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis 
                dataKey="name" 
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
              />
              <Tooltip 
                contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', border: 'none', color: '#f8fafc' }}
                labelStyle={{ fontWeight: 'bold', fontSize: '11px', color: '#38bdf8' }}
                itemStyle={{ fontSize: '12px' }}
                formatter={(value) => [`${value} kWh`, 'Combined load']}
              />
              <Area 
                type="monotone" 
                dataKey="energy" 
                stroke="#0ea5e9" 
                strokeWidth={2.5} 
                fillOpacity={1} 
                fill="url(#colorAnalyticsCons)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Grid: Block Comparison on Left, Room Ranking on Right */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Block comparison bar chart */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="border-b border-slate-100 pb-4">
            <h3 className="font-bold text-slate-800">Block-wise Grid Breakdown</h3>
            <p className="text-xs text-slate-500">Cumulative energy usage comparison today</p>
          </div>

          <div className="mt-8 h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={blockData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }} barSize={50}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="name" 
                  tickLine={false} 
                  axisLine={false} 
                  stroke="#94a3b8" 
                  fontSize={11} 
                  fontWeight="bold"
                />
                <YAxis 
                  tickLine={false} 
                  axisLine={false} 
                  stroke="#94a3b8" 
                  fontSize={10} 
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', border: 'none', color: '#f8fafc' }}
                  labelStyle={{ fontWeight: 'bold', fontSize: '11px' }}
                  itemStyle={{ fontSize: '12px' }}
                  formatter={(value) => [`${value} kWh`, 'Consumption']}
                />
                <Bar dataKey="consumption" radius={[6, 6, 0, 0]}>
                  {blockData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Room Rankings Bar Chart */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-2">
          <div className="border-b border-slate-100 pb-4">
            <h3 className="font-bold text-slate-800">Top 10 Energy-Consuming Rooms</h3>
            <p className="text-xs text-slate-500">Highest electricity consumers in the hostel today</p>
          </div>

          <div className="mt-6 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={roomData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="room" 
                  tickLine={false} 
                  axisLine={false} 
                  stroke="#94a3b8" 
                  fontSize={10}
                  fontWeight="semibold"
                />
                <YAxis 
                  tickLine={false} 
                  axisLine={false} 
                  stroke="#94a3b8" 
                  fontSize={10} 
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', border: 'none', color: '#f8fafc' }}
                  labelStyle={{ fontWeight: 'bold', fontSize: '11px', color: '#38bdf8' }}
                  itemStyle={{ fontSize: '12px' }}
                  formatter={(value, name, props) => [`${value} kWh`, `Room ${props.payload.room} (${props.payload.block})`]}
                />
                <Bar dataKey="consumption" fill="#14b8a6" radius={[4, 4, 0, 0]}>
                  {roomData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={entry.block === 'Block A' ? '#0ea5e9' : '#14b8a6'} 
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
