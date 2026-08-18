import React, { useState } from 'react';
import {
  Brain,
  Sparkles,
  AlertTriangle,
  ArrowRight,
  Boxes,
  CheckCircle2,
  TrendingUp,
  RotateCcw,
  ShieldAlert,
  Zap,
  Layers,
  ChevronRight
} from 'lucide-react';
import { useWarehouse } from '../../context/WarehouseContext';
import { ShortageResolutionModal } from './ShortageResolutionModal';
import { Order } from '../../types';
import { DecisionEngine } from '../../services/decisionEngine';

export const AIDecisionCenter: React.FC = () => {
  const { orders, products, allocateOrder, reorderProduct, rebalancePickers, showToast } = useWarehouse();
  const [selectedOrderForModal, setSelectedOrderForModal] = useState<Order | null>(null);

  // Find orders with shortage
  const shortageOrder = orders.find(
    (o) => o.id === 'ORD-1042' || o.stockStatus === 'Partially In Stock' || o.status === 'PARTIALLY_ALLOCATED'
  ) || orders[0];

  const targetProduct = products.find((p) => p.id === 'P-104') || products[3];
  const substitutes = DecisionEngine.findSimilarProducts(targetProduct, products);
  const bestSubstitute = substitutes[0];

  // Quick execution handlers
  const handleQuickSubstitute = () => {
    if (shortageOrder && bestSubstitute) {
      allocateOrder(shortageOrder.id, 'SUBSTITUTE', {
        allocatedQty: targetProduct.availableStock,
        substituteProductId: bestSubstitute.productId,
        substituteQty: Math.max(0, 10 - targetProduct.availableStock)
      });
    }
  };

  const handleQuickPartial = () => {
    if (shortageOrder) {
      allocateOrder(shortageOrder.id, 'PARTIAL', {
        allocatedQty: targetProduct.availableStock,
        backorderQty: 3
      });
    }
  };

  const handleQuickReorder = () => {
    reorderProduct(targetProduct.id, 30);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mb-6">
      {/* AI Decision Center Header */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-5 sm:p-6 border-b border-indigo-900/50">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="h-12 w-12 rounded-xl bg-blue-600/30 border border-blue-400/30 flex items-center justify-center text-blue-400 shadow-inner">
              <Brain className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white tracking-tight">AI Decision Center</h2>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-blue-500/20 text-blue-300 border border-blue-500/40 uppercase">
                  Autonomous Operations Engine
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Real-time bottleneck detection, shortage mitigation, and prescriptive actions.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start md:self-auto">
            <div className="px-3 py-1 rounded-lg bg-indigo-900/60 border border-indigo-700/50 text-xs font-semibold text-indigo-200 flex items-center gap-1.5">
              <Zap className="h-3.5 w-3.5 text-amber-400" />
              <span>3 Pending Smart Decisions</span>
            </div>
          </div>
        </div>
      </div>

      {/* Decision Cards Container */}
      <div className="p-5 sm:p-6 space-y-6">
        {/* Flagship Decision #1: Stock Shortage & Alternative Product Resolution */}
        <div className="rounded-xl border border-blue-200/80 bg-gradient-to-br from-blue-50/50 via-white to-indigo-50/30 p-5 shadow-xs">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 mb-4">
            <div className="flex items-start gap-3">
              <div className="h-9 w-9 rounded-xl bg-amber-100 text-amber-700 border border-amber-300/60 flex items-center justify-center shrink-0 mt-0.5">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-extrabold px-2 py-0.5 rounded bg-red-100 text-red-700 uppercase">
                    Critical Stock Shortage
                  </span>
                  <span className="text-xs font-bold text-slate-900">
                    Order {shortageOrder?.orderNumber || '#1042'} • requires 10 units
                  </span>
                  <span className="text-xs text-slate-500 font-medium">(Apex Logistics & Retail Corp)</span>
                </div>
                <p className="text-xs text-slate-600 mt-1 font-medium">
                  Requested: <strong>{targetProduct.name}</strong> • Available:{' '}
                  <span className="font-bold text-amber-700">{targetProduct.availableStock} units</span> •{' '}
                  <span className="text-red-600 font-bold">Shortage: 3 units</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start lg:self-auto">
              <button
                id="decision-view-alternatives-btn"
                onClick={() => setSelectedOrderForModal(shortageOrder)}
                className="px-3 py-1.5 rounded-lg border border-indigo-300 bg-white hover:bg-indigo-50 text-indigo-700 text-xs font-bold transition-colors flex items-center gap-1 shadow-2xs"
              >
                <span>View All Alternatives</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Detailed WHAT / WHY / NEXT STEP Framework */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4 text-xs">
            <div className="p-3 rounded-lg bg-white border border-slate-200">
              <p className="font-bold text-slate-400 uppercase tracking-wide text-[10px] mb-1">
                1. WHAT Happened?
              </p>
              <p className="text-slate-800 font-medium">
                Order requires 10 units, but only 7 usable units are available in Zone B (Shelf B-12). Shortage gap is 3 units.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-white border border-slate-200">
              <p className="font-bold text-slate-400 uppercase tracking-wide text-[10px] mb-1">
                2. WHY Did It Happen?
              </p>
              <p className="text-slate-800 font-medium">
                Weekend sales velocity ({targetProduct.avgDailyDemand} units/day) depleted buffer stock before the scheduled restocking delivery.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-950">
              <p className="font-bold text-indigo-700 uppercase tracking-wide text-[10px] mb-1">
                3. Prescribed Action
              </p>
              <p className="font-semibold text-indigo-900">
                Allocate 7 units and substitute 3 units with Wolf Grey (P-105, 92% similarity, 22 units in stock).
              </p>
            </div>
          </div>

          {/* Similar Products Recommendation Preview */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 mb-4">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
                <span>AI Recommended Substitute Products</span>
              </h4>
              <span className="text-[11px] text-slate-500">Live Inventory Match</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {substitutes.slice(0, 3).map((sub, idx) => (
                <div
                  key={sub.productId}
                  className={`p-3 rounded-lg border text-xs transition-all ${
                    idx === 0
                      ? 'bg-indigo-50/70 border-indigo-300 ring-1 ring-indigo-400/30'
                      : 'bg-slate-50/50 border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-slate-900 truncate max-w-[150px]">{sub.name}</span>
                    <span
                      className={`text-[10px] font-extrabold px-1.5 py-0.2 rounded ${
                        idx === 0 ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {sub.similarity}% Match
                    </span>
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-500 mt-1">
                    <span>Stock: <strong className="text-emerald-700 font-bold">{sub.stock} units</strong></span>
                    <span>Price: <strong>{sub.priceMatch}% match</strong></span>
                  </div>
                  <div className="flex justify-between items-center mt-2 pt-2 border-t border-slate-200/60 text-[11px]">
                    <span className="text-slate-400 font-mono">{sub.sku}</span>
                    <span className="font-bold text-indigo-700">Score: {sub.recommendationScore}/100</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Immediate Action Buttons Bar */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              id="decision-use-substitute-btn"
              onClick={handleQuickSubstitute}
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-all flex items-center gap-1.5"
            >
              <Sparkles className="h-4 w-4 text-amber-300" />
              <span>Use Recommended Substitute (Ship 7 + 3 Sub)</span>
            </button>

            <button
              id="decision-partial-btn"
              onClick={handleQuickPartial}
              className="px-3.5 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs font-semibold transition-colors"
            >
              Partial Allocate (7 units)
            </button>

            <button
              id="decision-backorder-btn"
              onClick={() => setSelectedOrderForModal(shortageOrder)}
              className="px-3.5 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs font-semibold transition-colors"
            >
              Backorder Remaining
            </button>

            <button
              id="decision-reorder-btn"
              onClick={handleQuickReorder}
              className="px-3.5 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs font-semibold transition-colors flex items-center gap-1"
            >
              <RotateCcw className="h-3.5 w-3.5 text-slate-500" />
              <span>Reorder 30 Units</span>
            </button>
          </div>
        </div>

        {/* Secondary Decision Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Decision #2: Order Prioritization & Competing Stock */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-indigo-600"></span>
                <h4 className="text-xs font-bold text-slate-900">Competing Stock Allocation Conflict</h4>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-100 text-indigo-800">
                Priority Score: 94 vs 58
              </span>
            </div>
            <p className="text-xs text-slate-600 font-medium">
              Order #1039 (VIP, deadline in 4h) and Order #1049 (Standard B2B, deadline in 24h) both require Smart Pallet Wrap (P-125, 4 units left).
            </p>
            <div className="p-2.5 rounded-lg bg-white border border-slate-200 text-xs text-slate-700">
              <strong className="text-indigo-700">AI Decision:</strong> Allocate all 4 remaining units to Order #1039 to satisfy enterprise SLA contract. Route Order #1049 to alternate batch.
            </div>
          </div>

          {/* Decision #3: Staff Rebalancing */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-amber-500"></span>
                <h4 className="text-xs font-bold text-slate-900">Zone Throughput Optimization</h4>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                Aisle Imbalance
              </span>
            </div>
            <p className="text-xs text-slate-600 font-medium">
              Zone A has 12 orders queued with only 1 active picker, while Zone C has 4 pickers on low workload.
            </p>
            <div className="p-2.5 rounded-lg bg-white border border-slate-200 text-xs text-slate-700">
              <strong className="text-emerald-700">AI Decision:</strong> Shift pickers Sarah Jenkins & Aaliyah Patel from Zone C to Zone A to cut pick wave delay by 42%.
            </div>
          </div>
        </div>
      </div>

      {/* Shortage Resolution Modal */}
      {selectedOrderForModal && (
        <ShortageResolutionModal
          order={selectedOrderForModal}
          isOpen={!!selectedOrderForModal}
          onClose={() => setSelectedOrderForModal(null)}
        />
      )}
    </div>
  );
};
