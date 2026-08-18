import React, { useState } from 'react';
import {
  Sliders,
  RotateCcw,
  CheckCircle2,
  Shield,
  Clock,
  Boxes,
  Bell,
  Cpu,
  Layers
} from 'lucide-react';
import { useWarehouse } from '../context/WarehouseContext';

export const SettingsPage: React.FC = () => {
  const { resetToInitialData, showToast } = useWarehouse();

  const [minStockDefault, setMinStockDefault] = useState(15);
  const [slaEnterpriseHours, setSlaEnterpriseHours] = useState(4);
  const [slaStandardHours, setSlaStandardHours] = useState(24);
  const [autoAllocationEnabled, setAutoAllocationEnabled] = useState(true);
  const [autoRebalanceEnabled, setAutoRebalanceEnabled] = useState(true);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('Warehouse operational rules saved successfully.', 'success');
  };

  const handleResetData = () => {
    if (window.confirm('Reset all warehouse orders, products, and exceptions back to default demo state?')) {
      resetToInitialData();
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          System Rules & Warehouse Configuration
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Fine-tune automated decision thresholds, SLA deadlines, picker workload tolerances, and persistence state.
        </p>
      </div>

      <form onSubmit={handleSaveSettings} className="space-y-6 text-xs">
        {/* Safety & Thresholds */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Boxes className="h-5 w-5 text-blue-600" />
            <h2 className="text-sm font-bold text-slate-900">Inventory & Safety Stock Policies</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider text-[11px] mb-1">
                Default Minimum Stock Buffer (Units)
              </label>
              <input
                type="number"
                value={minStockDefault}
                onChange={(e) => setMinStockDefault(parseInt(e.target.value) || 0)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg font-medium focus:bg-white"
              />
              <p className="text-[10px] text-slate-400 mt-1">
                Triggers AI low-stock alerts and purchase order recommendations when breached.
              </p>
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider text-[11px] mb-1">
                Shortage Auto-Substitution Similarity Threshold
              </label>
              <select className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg font-medium focus:bg-white">
                <option value="85">85% Minimum Product Similarity (Standard)</option>
                <option value="90">90% Strict Similarity (Conservative)</option>
                <option value="80">80% Relaxed Similarity (High Volume)</option>
              </select>
              <p className="text-[10px] text-slate-400 mt-1">
                Only suggest replacement SKUs matching category, specs, and price within threshold.
              </p>
            </div>
          </div>
        </div>

        {/* SLA & Priorities */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Clock className="h-5 w-5 text-indigo-600" />
            <h2 className="text-sm font-bold text-slate-900">SLA Delivery Rules & Priority Weights</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider text-[11px] mb-1">
                Enterprise VIP Contract SLA (Hours)
              </label>
              <input
                type="number"
                value={slaEnterpriseHours}
                onChange={(e) => setSlaEnterpriseHours(parseInt(e.target.value) || 1)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg font-medium focus:bg-white"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider text-[11px] mb-1">
                Standard B2B SLA (Hours)
              </label>
              <input
                type="number"
                value={slaStandardHours}
                onChange={(e) => setSlaStandardHours(parseInt(e.target.value) || 1)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg font-medium focus:bg-white"
              />
            </div>
          </div>
        </div>

        {/* Autonomous Engine Flags */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Cpu className="h-5 w-5 text-emerald-600" />
            <h2 className="text-sm font-bold text-slate-900">Autonomous Operations Engines</h2>
          </div>

          <div className="space-y-3">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={autoAllocationEnabled}
                onChange={(e) => setAutoAllocationEnabled(e.target.checked)}
                className="h-4 w-4 rounded text-blue-600 focus:ring-blue-500"
              />
              <div>
                <span className="font-bold text-slate-900">Automated Smart Inventory Allocation</span>
                <p className="text-[11px] text-slate-500">
                  Allow AI engine to auto-allocate full stock orders directly into picking waves.
                </p>
              </div>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={autoRebalanceEnabled}
                onChange={(e) => setAutoRebalanceEnabled(e.target.checked)}
                className="h-4 w-4 rounded text-blue-600 focus:ring-blue-500"
              />
              <div>
                <span className="font-bold text-slate-900">Autonomous Picker Rebalancing</span>
                <p className="text-[11px] text-slate-500">
                  Automatically flag bottlenecked aisles and recommend dynamic staff reassignment.
                </p>
              </div>
            </label>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            onClick={handleResetData}
            className="px-4 py-2.5 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold transition-colors flex items-center gap-1.5"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset Demo Data (Clear LocalStorage)</span>
          </button>

          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition-colors"
          >
            Save Configuration
          </button>
        </div>
      </form>
    </div>
  );
};
