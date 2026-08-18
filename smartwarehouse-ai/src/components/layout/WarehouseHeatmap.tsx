import React from 'react';
import { WarehouseZone } from '../../types';
import { useWarehouse } from '../../context/WarehouseContext';
import { Users, AlertCircle, ArrowRightLeft, Sparkles, Activity, Layers } from 'lucide-react';

export const WarehouseHeatmap: React.FC = () => {
  const { zones, rebalancePickers, showToast } = useWarehouse();

  // Find if Zone A has high workload while Zone C has low workload
  const zoneA = zones.find((z) => z.code === 'Zone A');
  const zoneC = zones.find((z) => z.code === 'Zone C');

  const canRebalance = zoneA && zoneC && zoneA.workload === 'HIGH' && zoneC.assignedStaff > 2;

  const handleRebalance = () => {
    rebalancePickers('Zone C', 'Zone A', 2);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-blue-600" />
            <h3 className="text-sm font-bold text-slate-900">Warehouse Workload Heatmap</h3>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time zone capacity, active picking waves, and dynamic staff allocation.
          </p>
        </div>

        {/* AI Action recommendation button */}
        {canRebalance ? (
          <button
            id="heatmap-rebalance-btn"
            onClick={handleRebalance}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition-all animate-pulse"
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            <span>Move 2 pickers from Zone C to Zone A</span>
          </button>
        ) : (
          <div className="flex items-center gap-1.5 text-xs text-emerald-600 font-semibold bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200/60">
            <Activity className="h-3.5 w-3.5" />
            <span>Workload Balanced Across Zones</span>
          </div>
        )}
      </div>

      {/* Grid of Warehouse Zones */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {zones.map((zone) => {
          const isHigh = zone.workload === 'HIGH';
          const isMed = zone.workload === 'MEDIUM';

          const badgeBg = isHigh
            ? 'bg-red-50 text-red-700 border-red-200'
            : isMed
            ? 'bg-amber-50 text-amber-700 border-amber-200'
            : 'bg-emerald-50 text-emerald-700 border-emerald-200';

          const progressBg = isHigh ? 'bg-red-500' : isMed ? 'bg-amber-500' : 'bg-emerald-500';

          return (
            <div
              key={zone.id}
              className={`p-3.5 rounded-lg border transition-all ${
                isHigh
                  ? 'bg-red-50/20 border-red-200'
                  : isMed
                  ? 'bg-amber-50/20 border-amber-200'
                  : 'bg-slate-50/60 border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      isHigh ? 'bg-red-500 animate-ping' : isMed ? 'bg-amber-500' : 'bg-emerald-500'
                    }`}
                  />
                  <h4 className="text-xs font-bold text-slate-800">{zone.code}</h4>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${badgeBg}`}>
                  {zone.workload} LOAD
                </span>
              </div>

              <p className="text-[11px] text-slate-500 truncate mb-3">{zone.name}</p>

              {/* Progress bar */}
              <div className="space-y-1 mb-3">
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-500">Utilization:</span>
                  <span className="font-bold text-slate-800">{zone.capacityUtilization}%</span>
                </div>
                <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${progressBg}`}
                    style={{ width: `${zone.capacityUtilization}%` }}
                  />
                </div>
              </div>

              {/* Stats Footer */}
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200/60 text-center">
                <div>
                  <p className="text-[10px] text-slate-400">Orders</p>
                  <p className="text-xs font-bold text-slate-800">{zone.activeOrders}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400">Pending</p>
                  <p className="text-xs font-bold text-slate-800">{zone.pendingPicks}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400">Pickers</p>
                  <p className="text-xs font-bold text-slate-800 flex items-center justify-center gap-1">
                    <Users className="h-3 w-3 text-slate-400" />
                    {zone.assignedStaff}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
