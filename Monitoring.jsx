import React, { useState } from 'react';
import { Search, Filter, AlertCircle, Eye, RefreshCw, Layers, CheckCircle2, AlertTriangle } from 'lucide-react';

export default function Monitoring({ 
  meters, 
  settings, 
  setCurrentPage, 
  setSelectedRoomId 
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [blockFilter, setBlockFilter] = useState('All');
  const [floorFilter, setFloorFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const rooms = Object.values(meters);

  // --- Filtering Logic ---
  const filteredRooms = rooms.filter(room => {
    const matchesSearch = room.room.toLowerCase().includes(searchTerm.toLowerCase().trim());
    const matchesBlock = blockFilter === 'All' || room.block === blockFilter;
    const matchesFloor = floorFilter === 'All' || room.floor === floorFilter;
    const matchesStatus = statusFilter === 'All' || 
      (statusFilter === 'Risk' && (room.riskLevel === 'High Risk' || room.riskLevel === 'Moderate Risk')) ||
      room.status === statusFilter || 
      room.riskLevel === statusFilter;
      
    return matchesSearch && matchesBlock && matchesFloor && matchesStatus;
  });

  // Group rooms by Block and Floor for structural rendering
  const getGroupedRooms = () => {
    const grouped = {};
    
    filteredRooms.forEach(room => {
      if (!grouped[room.block]) {
        grouped[room.block] = {};
      }
      if (!grouped[room.block][room.floor]) {
        grouped[room.block][room.floor] = [];
      }
      grouped[room.block][room.floor].push(room);
    });

    // Sort blocks, floors, and rooms keys
    const sortedGrouped = {};
    Object.keys(grouped).sort().forEach(block => {
      sortedGrouped[block] = {};
      Object.keys(grouped[block]).sort().forEach(floor => {
        sortedGrouped[block][floor] = grouped[block][floor].sort((a, b) => a.room.localeCompare(b.room));
      });
    });

    return sortedGrouped;
  };

  const groupedData = getGroupedRooms();

  const handleRoomClick = (roomId) => {
    setSelectedRoomId(roomId);
    setCurrentPage('room-details');
  };

  const getStatusBadge = (status, risk) => {
    if (status === 'Critical' || risk === 'High Risk') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-bold text-rose-600">
          <AlertCircle size={12} />
          Critical
        </span>
      );
    }
    if (status === 'High' || risk === 'Moderate Risk') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-600">
          <AlertTriangle size={12} />
          High
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-0.5 text-xs font-bold text-green-600">
        <CheckCircle2 size={12} />
        Normal
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Search and Filters Header Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          {/* Search bar */}
          <div className="relative md:col-span-1">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
              <Search size={16} />
            </span>
            <input
              type="text"
              placeholder="Search room (e.g. A102)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50/50 py-2.5 pl-9 pr-4 text-xs font-medium text-slate-800 placeholder-slate-400 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-500 transition-all"
            />
          </div>

          {/* Block filter */}
          <div className="relative">
            <select
              value={blockFilter}
              onChange={(e) => setBlockFilter(e.target.value)}
              className="w-full appearance-none rounded-lg border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-xs font-semibold text-slate-700 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-500 transition-all"
            >
              <option value="All">All Hostel Blocks</option>
              <option value="Block A">Block A</option>
              <option value="Block B">Block B</option>
            </select>
          </div>

          {/* Floor filter */}
          <div className="relative">
            <select
              value={floorFilter}
              onChange={(e) => setFloorFilter(e.target.value)}
              className="w-full appearance-none rounded-lg border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-xs font-semibold text-slate-700 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-500 transition-all"
            >
              <option value="All">All Floors</option>
              <option value="Floor 1">Floor 1</option>
              <option value="Floor 2">Floor 2</option>
              <option value="Floor 3">Floor 3</option>
            </select>
          </div>

          {/* Status filter */}
          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full appearance-none rounded-lg border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-xs font-semibold text-slate-700 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-500 transition-all"
            >
              <option value="All">All Usage States</option>
              <option value="Normal">Normal Status</option>
              <option value="High">High Usage Status</option>
              <option value="Critical">Critical Usage Status</option>
              <option value="Risk">Flagged Anomalies</option>
            </select>
          </div>
        </div>
      </div>

      {/* Grid: Room Hierarchy list */}
      <div className="space-y-8">
        {Object.keys(groupedData).length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center text-slate-400">
            <Layers size={40} className="mb-3 text-slate-300" />
            <h3 className="font-bold text-slate-700">No rooms match filter</h3>
            <p className="text-xs mt-1">Try modifying your active filters or clear the search criteria.</p>
            <button
              onClick={() => {
                setSearchTerm('');
                setBlockFilter('All');
                setFloorFilter('All');
                setStatusFilter('All');
              }}
              className="mt-4 rounded-lg bg-teal-50 px-4 py-2 text-xs font-bold text-teal-600 hover:bg-teal-100"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          Object.keys(groupedData).map(block => (
            <div key={block} className="space-y-5">
              {/* Block Header */}
              <div className="flex items-center gap-2.5 border-b border-slate-200 pb-2">
                <div className="rounded-lg bg-teal-500/10 p-1.5 text-teal-600">
                  <Layers size={18} />
                </div>
                <h3 className="text-lg font-extrabold text-slate-800">{block}</h3>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
                  {Object.values(groupedData[block]).reduce((acc, f) => acc + f.length, 0)} Active Rooms
                </span>
              </div>

              {/* Floors Grouping */}
              <div className="space-y-6">
                {Object.keys(groupedData[block]).map(floor => (
                  <div key={floor} className="space-y-3 pl-2">
                    <h4 className="text-xs font-extrabold tracking-wider text-slate-400 uppercase">
                      {floor}
                    </h4>

                    {/* Room Grid */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
                      {groupedData[block][floor].map(room => {
                        const estMonthlyCost = room.monthlyUsage * settings.electricityRate;
                        const isRisk = room.riskLevel !== 'Normal';
                        
                        return (
                          <div 
                            key={room.id}
                            onClick={() => handleRoomClick(room.id)}
                            className={`
                              group relative flex flex-col justify-between rounded-xl border bg-white p-4 shadow-2xs hover:shadow-xs transition-all duration-200 cursor-pointer
                              ${isRisk 
                                ? room.riskLevel === 'High Risk'
                                  ? 'border-rose-200 hover:border-rose-400 hover:bg-rose-50/10'
                                  : 'border-amber-200 hover:border-amber-400 hover:bg-amber-50/10'
                                : 'border-slate-200 hover:border-teal-400'}
                            `}
                          >
                            {/* Card Top */}
                            <div className="flex items-start justify-between">
                              <div>
                                <h4 className="font-extrabold text-slate-800 group-hover:text-teal-600 transition-colors">
                                  Room {room.room}
                                </h4>
                                <span className="text-[10px] text-slate-400">{room.block} • {room.floor}</span>
                              </div>
                              {getStatusBadge(room.status, room.riskLevel)}
                            </div>

                            {/* Meter Metrics */}
                            <div className="my-4.5 grid grid-cols-2 gap-2 border-y border-slate-100 py-3.5">
                              <div>
                                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">
                                  Current Load
                                </span>
                                <span className="text-sm font-black text-slate-800">
                                  {room.currentUsage.toFixed(1)} kW
                                </span>
                              </div>
                              <div>
                                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">
                                  Monthly Total
                                </span>
                                <span className="text-sm font-black text-slate-800">
                                  {room.monthlyUsage.toFixed(0)} kWh
                                </span>
                              </div>
                            </div>

                            {/* Card Bottom */}
                            <div className="flex items-center justify-between text-xs pt-1">
                              <div>
                                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block leading-none">
                                  Est. Monthly Cost
                                </span>
                                <span className="text-xs font-black text-slate-700">
                                  ${estMonthlyCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </span>
                              </div>
                              <button 
                                className="flex items-center gap-1 font-bold text-teal-600 hover:text-teal-700 opacity-0 group-hover:opacity-100 transition-opacity text-[11px]"
                              >
                                <Eye size={12} />
                                Details
                              </button>
                            </div>

                            {/* Tiny anomaly notification flag on card */}
                            {isRisk && (
                              <div className={`absolute top-0 right-1/3 -translate-y-1/2 rounded-full px-2 py-0.5 text-[8px] font-black uppercase text-white shadow-sm tracking-wide ${room.riskLevel === 'High Risk' ? 'bg-rose-500' : 'bg-amber-500'}`}>
                                {room.riskLevel}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
