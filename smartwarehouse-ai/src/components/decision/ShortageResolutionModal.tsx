import React, { useState } from 'react';
import {
  X,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  TrendingUp,
  Box,
  Layers,
  ShoppingBag,
  RefreshCw
} from 'lucide-react';
import { Order, Product, SimilarProduct } from '../../types';
import { useWarehouse } from '../../context/WarehouseContext';
import { DecisionEngine } from '../../services/decisionEngine';

interface ShortageModalProps {
  order: Order;
  isOpen: boolean;
  onClose: () => void;
}

export const ShortageResolutionModal: React.FC<ShortageModalProps> = ({ order, isOpen, onClose }) => {
  const { products, allocateOrder, reorderProduct } = useWarehouse();
  const [selectedSubstituteId, setSelectedSubstituteId] = useState<string>('');

  if (!isOpen) return null;

  const targetItem = order.items[0];
  const requestedProduct = products.find((p) => p.id === targetItem?.productId);

  if (!targetItem || !requestedProduct) return null;

  const requestedQty = targetItem.quantityRequested;
  const availableQty = requestedProduct.availableStock;
  const shortageQty = Math.max(0, requestedQty - availableQty);

  // Compute similar substitute products
  const substitutes = DecisionEngine.findSimilarProducts(requestedProduct, products);
  const activeSubstitute = substitutes.find((s) => s.productId === selectedSubstituteId) || substitutes[0];

  const handleApplySubstitute = () => {
    if (!activeSubstitute) return;
    allocateOrder(order.id, 'SUBSTITUTE', {
      allocatedQty: availableQty,
      substituteProductId: activeSubstitute.productId,
      substituteQty: shortageQty
    });
    onClose();
  };

  const handlePartialAllocateOnly = () => {
    allocateOrder(order.id, 'PARTIAL', {
      allocatedQty: availableQty,
      backorderQty: shortageQty
    });
    onClose();
  };

  const handleBackorderAll = () => {
    allocateOrder(order.id, 'BACKORDER', {
      backorderQty: requestedQty
    });
    onClose();
  };

  const handleReorder = () => {
    reorderProduct(requestedProduct.id, requestedProduct.recommendedReorderQty || 30);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-3xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-blue-600/30 border border-blue-400/30 flex items-center justify-center text-blue-400">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white">Smart Inventory Allocation Resolver</h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-500/20 text-red-300 border border-red-500/30">
                  Stock Shortage: {shortageQty} units
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Order <span className="text-white font-semibold">{order.orderNumber}</span> • Customer: {order.customerName}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Diagnostic Banner - WHAT, WHY, NEXT STEP */}
          <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-200 text-amber-900 space-y-2">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-amber-900 uppercase tracking-wide">
                  Operational Diagnosis
                </h4>
                <p className="text-xs font-medium text-amber-800 mt-1">
                  <strong>WHAT:</strong> Order requires {requestedQty} units of{' '}
                  <span className="font-bold underline">{requestedProduct.name}</span>, but only {availableQty} units are usable in {requestedProduct.location}.
                </p>
                <p className="text-xs text-amber-700 mt-1">
                  <strong>WHY:</strong> Velocity of {requestedProduct.avgDailyDemand} units/day exceeded weekend replenishment. {requestedProduct.damagedStock > 0 ? `${requestedProduct.damagedStock} unit(s) quarantined as damaged.` : ''}
                </p>
                <p className="text-xs font-semibold text-amber-900 mt-1 bg-amber-100/70 p-2 rounded-lg border border-amber-200">
                  <strong>NEXT STEP:</strong> Allocate {availableQty} units immediately to meet SLA, and fulfill remaining {shortageQty} units using recommended substitute product.
                </p>
              </div>
            </div>
          </div>

          {/* Breakdown Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center">
              <p className="text-[11px] font-semibold text-slate-500 uppercase">Requested</p>
              <p className="text-xl font-bold text-slate-900 mt-1">{requestedQty} units</p>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-center">
              <p className="text-[11px] font-semibold text-emerald-700 uppercase">Usable Available</p>
              <p className="text-xl font-bold text-emerald-800 mt-1">{availableQty} units</p>
            </div>
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-center">
              <p className="text-[11px] font-semibold text-amber-700 uppercase">Reserved / Damaged</p>
              <p className="text-xl font-bold text-amber-800 mt-1">
                {requestedProduct.reservedStock} / {requestedProduct.damagedStock}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-center">
              <p className="text-[11px] font-semibold text-red-700 uppercase">Shortage Gap</p>
              <p className="text-xl font-bold text-red-700 mt-1">-{shortageQty} units</p>
            </div>
          </div>

          {/* Substitute Ranking Section */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-indigo-600" />
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  AI-Ranked Substitute Recommendations
                </h4>
              </div>
              <span className="text-xs text-slate-500">Ranked by SKU similarity & inventory health</span>
            </div>

            <div className="space-y-2.5">
              {substitutes.map((sub, idx) => {
                const isSelected = (selectedSubstituteId || substitutes[0]?.productId) === sub.productId;
                return (
                  <div
                    key={sub.productId}
                    onClick={() => setSelectedSubstituteId(sub.productId)}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      isSelected
                        ? 'bg-indigo-50/70 border-indigo-500 ring-2 ring-indigo-500/20 shadow-xs'
                        : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`h-7 w-7 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${
                          idx === 0
                            ? 'bg-amber-400 text-slate-900'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        #{idx + 1}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-xs font-bold text-slate-900">{sub.name}</p>
                          {idx === 0 && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 border border-indigo-200">
                              Top Match
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">{sub.reason}</p>
                        <div className="flex flex-wrap items-center gap-3 mt-1.5 text-[11px]">
                          <span className="text-slate-600 font-medium">
                            SKU: <span className="font-mono text-slate-800">{sub.sku}</span>
                          </span>
                          <span className="font-bold text-emerald-600">{sub.stock} units available</span>
                          <span className="text-slate-500">Price Match: {sub.priceMatch}%</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 self-end sm:self-center">
                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 uppercase font-semibold">AI Match Score</span>
                        <div className="text-base font-extrabold text-indigo-600">{sub.recommendationScore}/100</div>
                      </div>
                      <div
                        className={`h-5 w-5 rounded-full border flex items-center justify-center ${
                          isSelected ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300'
                        }`}
                      >
                        {isSelected && <CheckCircle2 className="h-3.5 w-3.5" />}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Action Decision Selector Matrix */}
          <div className="pt-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              Select Execution Strategy
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Option 1: Top Recommended Substitute */}
              <div className="p-4 rounded-xl border-2 border-indigo-600 bg-indigo-50/40 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-indigo-900">Option 1 — Partial + Substitute</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-600 text-white">
                    Recommended
                  </span>
                </div>
                <p className="text-xs text-indigo-950">
                  Allocate <strong>{availableQty}</strong> original units + <strong>{shortageQty}</strong> units of {activeSubstitute?.name || 'substitute'}. Order fulfilled immediately.
                </p>
                <button
                  id="modal-use-substitute-btn"
                  onClick={handleApplySubstitute}
                  className="w-full mt-2 py-2 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-colors flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                  <span>Use Recommended Substitute</span>
                </button>
              </div>

              {/* Option 2: Partial Only */}
              <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">Option 2 — Partial Allocate Only</span>
                  <span className="text-[10px] text-slate-500 font-medium">Ship Partial</span>
                </div>
                <p className="text-xs text-slate-600">
                  Ship {availableQty} units right away. Place {shortageQty} remaining units on active backorder.
                </p>
                <button
                  id="modal-partial-btn"
                  onClick={handlePartialAllocateOnly}
                  className="w-full mt-2 py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold transition-colors"
                >
                  Partial Allocate ({availableQty} units)
                </button>
              </div>

              {/* Option 3: Backorder */}
              <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">Option 3 — Hold & Backorder All</span>
                  <span className="text-[10px] text-slate-500 font-medium">Hold Wave</span>
                </div>
                <p className="text-xs text-slate-600">
                  Hold the entire order until complete replenishment arrives. Notify customer.
                </p>
                <button
                  id="modal-backorder-btn"
                  onClick={handleBackorderAll}
                  className="w-full mt-2 py-2 px-3 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors"
                >
                  Place on Backorder
                </button>
              </div>

              {/* Option 4: Reorder */}
              <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">Option 4 — Replenishment Reorder</span>
                  <span className="text-[10px] text-slate-500 font-medium">Vendor PO</span>
                </div>
                <p className="text-xs text-slate-600">
                  Issue automated supplier purchase order for {requestedProduct.recommendedReorderQty || 30} units.
                </p>
                <button
                  id="modal-reorder-btn"
                  onClick={handleReorder}
                  className="w-full mt-2 py-2 px-3 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors"
                >
                  Reorder {requestedProduct.recommendedReorderQty || 30} units
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <span className="text-xs text-slate-500">Autonomous WMS Decision Engine v2.4</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-white transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
