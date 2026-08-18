import React, { useState } from 'react';
import {
  ShieldAlert,
  AlertTriangle,
  Sparkles,
  CheckCircle2,
  XCircle,
  RotateCcw,
  ArrowRight,
  Boxes,
  HelpCircle,
  Flame,
  Check
} from 'lucide-react';
import { useWarehouse } from '../context/WarehouseContext';
import { WarehouseException } from '../types';

export const ExceptionsPage: React.FC = () => {
  const { exceptions, resolveException, orders, products, showToast } = useWarehouse();

  const [filterSeverity, setFilterSeverity] = useState<string>('All');

  const filteredExceptions = exceptions.filter((ex) => {
    if (filterSeverity === 'All') return true;
    return ex.severity === filterSeverity;
  });

  const getSeverityBadge = (sev: string) => {
    switch (sev) {
      case 'CRITICAL':
        return 'bg-red-100 text-red-700 border-red-200 font-black';
      case 'HIGH':
        return 'bg-amber-100 text-amber-800 border-amber-200 font-bold';
      case 'MEDIUM':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Exception & Discrepancy Command Center
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Automated anomaly triage, bin discrepancy resolution, and shortage mitigation.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-red-50 border border-red-200 text-red-800 flex items-center gap-1.5">
            <Flame className="h-4 w-4 text-red-600 animate-pulse" />
            <span>{exceptions.filter((e) => e.status === 'OPEN').length} Open Exceptions</span>
          </span>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="bg-white rounded-xl border border-slate-200 p-3 shadow-xs flex items-center justify-between">
        <div className="flex items-center gap-2">
          {['All', 'CRITICAL', 'HIGH', 'MEDIUM'].map((sev) => (
            <button
              key={sev}
              onClick={() => setFilterSeverity(sev)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                filterSeverity === sev
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200'
              }`}
            >
              {sev} Severity
            </button>
          ))}
        </div>

        <span className="text-xs text-slate-500">
          Showing <strong>{filteredExceptions.length}</strong> records
        </span>
      </div>

      {/* Exceptions Stream Cards */}
      <div className="space-y-4">
        {filteredExceptions.length === 0 ? (
          <div className="p-12 bg-white rounded-2xl border border-slate-200 text-center text-slate-400">
            No active exceptions matching your criteria.
          </div>
        ) : (
          filteredExceptions.map((ex) => {
            const isOpen = ex.status === 'OPEN';

            return (
              <div
                key={ex.id}
                className={`p-5 rounded-2xl border transition-all ${
                  isOpen
                    ? ex.severity === 'CRITICAL'
                      ? 'bg-white border-red-300 ring-1 ring-red-400/20 shadow-xs'
                      : 'bg-white border-amber-300 shadow-xs'
                    : 'bg-slate-50/70 border-slate-200 opacity-80'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2.5">
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border ${getSeverityBadge(ex.severity)}`}>
                      {ex.severity}
                    </span>
                    <span className="text-sm font-bold text-slate-900">{ex.type}</span>
                    <span className="text-xs font-mono text-blue-600 font-semibold">• {ex.orderNumber}</span>
                  </div>

                  <span
                    className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
                      isOpen ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {ex.status}
                  </span>
                </div>

                <p className="text-xs text-slate-700 font-medium mb-3">{ex.description}</p>

                {/* AI Resolution Recommendation Box */}
                <div className="p-3.5 rounded-xl bg-indigo-50/80 border border-indigo-200 space-y-1 text-xs mb-4">
                  <div className="flex items-center gap-1.5 font-bold text-indigo-950">
                    <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
                    <span>AI Prescribed Resolution</span>
                  </div>
                  <p className="text-indigo-900 font-medium">{ex.suggestedAction}</p>
                </div>

                {/* Action Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                  <div className="text-[11px] text-slate-400">
                    Logged: {new Date(ex.createdAt).toLocaleTimeString()}
                  </div>

                  {isOpen ? (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => resolveException(ex.id, ex.suggestedAction)}
                        className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Execute Recommended Fix</span>
                      </button>

                      <button
                        onClick={() => resolveException(ex.id, 'Escalated to shift warehouse manager.')}
                        className="px-3 py-1.5 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition-colors"
                      >
                        Escalate
                      </button>
                    </div>
                  ) : (
                    <div className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
                      <Check className="h-4 w-4" />
                      <span>Resolved: {ex.resolutionNotes}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
