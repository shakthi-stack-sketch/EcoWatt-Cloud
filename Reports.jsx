import React, { useRef } from 'react';
import { FileText, Printer, Download, TrendingUp, Sparkles, Building, AlertTriangle, Coins } from 'lucide-react';

export default function Reports({ meters, alerts, settings }) {
  const rooms = Object.values(meters);

  // --- Aggregate Stats ---
  const totalMeters = rooms.length;
  const totalMonthlyUsage = rooms.reduce((sum, r) => sum + r.monthlyUsage, 0);
  const estimatedCost = totalMonthlyUsage * settings.electricityRate;

  // Highest monthly consuming room
  const highestRoom = rooms.length > 0 
    ? rooms.reduce((max, r) => r.monthlyUsage > max.monthlyUsage ? r : max, rooms[0])
    : null;

  // Lowest monthly consuming room
  const lowestRoom = rooms.length > 0 
    ? rooms.reduce((min, r) => r.monthlyUsage < min.monthlyUsage ? r : min, rooms[0])
    : null;

  // Block wise sums
  const blockSummary = rooms.reduce((acc, room) => {
    if (!acc[room.block]) {
      acc[room.block] = { usage: 0, cost: 0, count: 0 };
    }
    acc[room.block].usage += room.monthlyUsage;
    acc[room.block].cost += room.monthlyUsage * settings.electricityRate;
    acc[room.block].count += 1;
    return acc;
  }, {});

  // Count abnormal alerts (Risk level was moderate or high)
  const abnormalAlertsCount = alerts.filter(a => a.type.includes('Anomaly')).length;

  const handlePrint = () => {
    window.print();
  };

  const activeMonthName = new Date().toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

  return (
    <div className="space-y-6">
      {/* Printable Report Styles */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-area, #printable-area * {
            visibility: visible;
          }
          #printable-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            padding: 20px;
            color: #000 !important;
            background: #fff !important;
          }
          .no-print {
            display: none !important;
          }
          /* Fix layout splits in printing */
          .print-grid {
            display: grid !important;
            grid-template-columns: repeat(2, 1fr) !important;
            gap: 15px !important;
          }
          .print-cards-grid {
            display: grid !important;
            grid-template-columns: repeat(4, 1fr) !important;
            gap: 10px !important;
          }
        }
      `}</style>

      {/* Control Actions Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 no-print">
        <div>
          <h3 className="font-bold text-slate-800">Monthly Utility Reports</h3>
          <p className="text-xs text-slate-500">Generate, review, and print electrical utility report logs</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 rounded-lg bg-teal-500 hover:bg-teal-600 active:scale-95 text-slate-950 font-bold px-4 py-2.5 text-xs shadow-xs transition-all"
          >
            <Printer size={14} />
            Print Report Sheet
          </button>
        </div>
      </div>

      {/* Main Report Container - This target gets printed */}
      <div id="printable-area" className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xs space-y-8">
        
        {/* Printable Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between border-b-2 border-slate-900 pb-5 gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900 text-teal-400 font-bold no-print">
              <FileText size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">EcoWatt Cloud Report</h2>
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">HOSTEL ELECTRICITY CONSUMPTION SUMMARY</p>
            </div>
          </div>
          <div className="text-left md:text-right">
            <p className="text-xs font-bold text-slate-500 uppercase">Billing Cycle Month</p>
            <span className="text-base font-black text-slate-900">{activeMonthName}</span>
          </div>
        </div>

        {/* Dynamic Metric Cards (Print friendly) */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 print-cards-grid">
          <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Consumption</span>
            <span className="text-lg font-black text-slate-800 mt-1 block">{totalMonthlyUsage.toFixed(1)} kWh</span>
            <span className="text-[9px] text-slate-500 block mt-1">across {totalMeters} active meters</span>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Estimated Cost</span>
            <span className="text-lg font-black text-teal-700 mt-1 block">${estimatedCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            <span className="text-[9px] text-slate-500 block mt-1">based on ${settings.electricityRate}/kWh rate</span>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Anomaly Alert Incidents</span>
            <span className="text-lg font-black text-rose-600 mt-1 block">{abnormalAlertsCount}</span>
            <span className="text-[9px] text-slate-500 block mt-1">flagged abnormal loads</span>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Highest Consumer Room</span>
            {highestRoom && (
              <>
                <span className="text-sm font-black text-slate-800 mt-1 block truncate">Room {highestRoom.room} ({highestRoom.block})</span>
                <span className="text-[9px] text-rose-600 block font-semibold">{highestRoom.monthlyUsage.toFixed(0)} kWh month load</span>
              </>
            )}
          </div>
        </div>

        {/* Section: Block and Anomaly Breakdown */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 print-grid">
          {/* Block Breakdown */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-200 pb-2">
              Block Consumption Distribution
            </h3>
            
            <div className="space-y-3">
              {Object.keys(blockSummary).map(block => (
                <div key={block} className="rounded-lg border border-slate-100 p-4.5 bg-slate-50/20">
                  <div className="flex items-center justify-between font-bold text-sm">
                    <span className="text-slate-800">{block}</span>
                    <span className="text-slate-900">{blockSummary[block].usage.toFixed(1)} kWh</span>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between text-xs text-slate-500 font-medium">
                    <span>Meters: {blockSummary[block].count} rooms</span>
                    <span className="font-extrabold text-teal-600">Cost: ${blockSummary[block].cost.toFixed(2)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Anomaly & Peak Consumer highlights */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-200 pb-2">
              Billing Analytics & Peaks
            </h3>
            
            <div className="space-y-3.5 text-xs">
              <div className="flex justify-between items-center py-2.5 border-b border-slate-100">
                <span className="text-slate-500 font-semibold">Highest Room Consumer:</span>
                {highestRoom && (
                  <span className="font-bold text-slate-800">
                    Room {highestRoom.room} (${(highestRoom.monthlyUsage * settings.electricityRate).toFixed(2)})
                  </span>
                )}
              </div>

              <div className="flex justify-between items-center py-2.5 border-b border-slate-100">
                <span className="text-slate-500 font-semibold">Lowest Room Consumer:</span>
                {lowestRoom && (
                  <span className="font-bold text-slate-800">
                    Room {lowestRoom.room} (${(lowestRoom.monthlyUsage * settings.electricityRate).toFixed(2)})
                  </span>
                )}
              </div>

              <div className="flex justify-between items-center py-2.5 border-b border-slate-100">
                <span className="text-slate-500 font-semibold">Electricity Utility Unit Rate:</span>
                <span className="font-bold text-slate-800">${settings.electricityRate} / kWh</span>
              </div>

              <div className="flex justify-between items-center py-2.5">
                <span className="text-slate-500 font-semibold">Year-over-Year Energy Delta:</span>
                <span className="font-bold text-green-600 bg-green-50 rounded-md px-1.5 py-0.5">-1.2% (Reduced Grid Loss)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Table of Rooms Consumption list */}
        <div className="space-y-4 pt-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-200 pb-2">
            Detailed Room Electricity Records
          </h3>
          
          <table className="w-full border-collapse text-left text-xs font-medium">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="p-3">Room Number</th>
                <th className="p-3">Block Group</th>
                <th className="p-3">Floor Layout</th>
                <th className="p-3 text-right">Monthly usage</th>
                <th className="p-3 text-right">Unit Rate</th>
                <th className="p-3 text-right">Total cost</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150 text-slate-700">
              {rooms.sort((a,b) => a.id.localeCompare(b.id)).map(room => {
                const cost = room.monthlyUsage * settings.electricityRate;
                return (
                  <tr key={room.id} className="hover:bg-slate-50/40">
                    <td className="p-3 font-bold text-slate-800">Room {room.room}</td>
                    <td className="p-3">{room.block}</td>
                    <td className="p-3">{room.floor}</td>
                    <td className="p-3 text-right">{room.monthlyUsage.toFixed(1)} kWh</td>
                    <td className="p-3 text-right">${settings.electricityRate}/kWh</td>
                    <td className="p-3 text-right font-bold text-slate-900">${cost.toFixed(2)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Report Footer / Signature Area */}
        <div className="flex justify-between items-end border-t border-slate-200 pt-10 text-[11px] text-slate-500">
          <div>
            <p>Report Generated: {new Date().toLocaleString()}</p>
            <p>EcoWatt Cloud Utility Monitoring Platform</p>
          </div>
          <div className="text-center w-48 border-t border-slate-400 pt-2 font-semibold text-slate-800">
            Hostel Administrator Signature
          </div>
        </div>
      </div>
    </div>
  );
}
