import React, { useState } from 'react';
import {
  Cpu,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  Boxes,
  Layers,
  RotateCcw,
  Clock,
  ShieldCheck,
  ChevronRight,
  ShoppingBag
} from 'lucide-react';
import { useWarehouse } from '../context/WarehouseContext';
import { DecisionEngine } from '../services/decisionEngine';
import { Order, Product } from '../types';

export const AllocationPage: React.FC = () => {
  const { orders, products, allocateOrder, reorderProduct, showToast } = useWarehouse();

  // Find all orders that need allocation or are in shortage
  const allocationQueue = orders.filter(
    (o) => ['CREATED', 'PRIORITIZED', 'PARTIALLY_ALLOCATED', 'ALLOCATED', 'BACKORDERED'].includes(o.status)
  );

  const [selectedOrderId, setSelectedOrderId] = useState<string>(allocationQueue[0]?.id || 'ORD-1042');
  const [selectedSubId, setSelectedSubId] = useState<string>('');

  const activeOrder = orders.find((o) => o.id === selectedOrderId) || allocationQueue[0];
  const targetItem = activeOrder?.items[0];
  const requestedProduct = products.find((p) => p.id === targetItem?.productId);

  const requestedQty = targetItem ? targetItem.quantityRequested : 10;
  const availableQty = requestedProduct ? requestedProduct.availableStock : 7;
  const reservedQty = requestedProduct ? requestedProduct.reservedStock : 2;
  const damagedQty = requestedProduct ? requestedProduct.damagedStock : 1;
  const shortageQty = Math.max(0, requestedQty - availableQty);

  // Substitute recommendations
  const substitutes = requestedProduct ? DecisionEngine.findSimilarProducts(requestedProduct, products) : [];
  const activeSubstitute = substitutes.find((s) => s.productId === selectedSubId) || substitutes[0];

  const handleApplySubstitute = () => {
    if (!activeOrder || !activeSubstitute) return;
    allocateOrder(activeOrder.id, 'SUBSTITUTE', {
      allocatedQty: availableQty,
      substituteProductId: activeSubstitute.productId,
      substituteQty: shortageQty
    });
  };

  const handlePartialAllocateOnly = () => {
    if (!activeOrder) return;
    allocateOrder(activeOrder.id, 'PARTIAL', {
      allocatedQty: availableQty,
      backorderQty: shortageQty
    });
  };

  const handleBackorderAll = () => {
    if (!activeOrder) return;
    allocateOrder(activeOrder.id, 'BACKORDER', {
      backorderQty: requestedQty
    });
  };

  const handleReorderProduct = () => {
    if (!requestedProduct) return;
    reorderProduct(requestedProduct.id, requestedProduct.recommendedReorderQty || 30);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-indigo-600/10 text-indigo-600 flex items-center justify-center font-bold">
            <Cpu className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Smart Inventory Allocation Workspace
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Autonomous shortage resolution, SKU substitution ranking, and allocation execution.
            </p>
          </div>
        </div>
      </div>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Order Selection Queue (4 Cols) */}
        <div className="lg:col-span-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Allocation Queue ({allocationQueue.length})
            </h3>
            <span className="text-[11px] text-indigo-600 font-semibold">Priority Sorted</span>
          </div>

          <div className="space-y-2">
            {allocationQueue.map((order) => {
              const isSelected = order.id === selectedOrderId;
              const isShortage = order.stockStatus === 'Partially In Stock' || order.status === 'PARTIALLY_ALLOCATED';

              return (
                <div
                  key={order.id}
                  onClick={() => setSelectedOrderId(order.id)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-50/80 border-indigo-500 ring-2 ring-indigo-500/20 shadow-xs'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-blue-600">{order.orderNumber}</span>
                      <span
                        className={`text-[10px] font-extrabold px-1.5 py-0.2 rounded ${
                          order.priority === 'CRITICAL'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {order.priority} ({order.priorityScore})
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400">
                      {new Date(order.deliveryDeadline).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <p className="text-xs font-semibold text-slate-800 truncate">{order.customerName}</p>
                  <p className="text-[11px] text-slate-500 truncate mt-0.5">
                    {order.items[0]?.productName} ({order.items[0]?.quantityRequested} req)
                  </p>

                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-200/60 text-[11px]">
                    <span
                      className={`font-semibold flex items-center gap-1 ${
                        isShortage ? 'text-red-600' : 'text-emerald-600'
                      }`}
                    >
                      {isShortage && <AlertTriangle className="h-3 w-3" />}
                      {order.stockStatus}
                    </span>
                    <span className="text-slate-400 font-medium">{order.status}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Allocation Decision Workspace (8 Cols) */}
        {activeOrder && targetItem && requestedProduct ? (
          <div className="lg:col-span-8 space-y-6">
            {/* Active Order Summary Banner */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-bold text-slate-900">
                      Order {activeOrder.orderNumber} Manifest Analysis
                    </h2>
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                      {activeOrder.customerTier}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Customer: <strong className="text-slate-700">{activeOrder.customerName}</strong>
                  </p>
                </div>

                <div className="text-right">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Delivery Deadline</span>
                  <p className="text-xs font-bold text-slate-800 flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-blue-600" />
                    {new Date(activeOrder.deliveryDeadline).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>

              {/* Exact Stock Breakdown required in Prompt */}
              <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 text-center text-xs">
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <p className="text-[10px] text-slate-400 uppercase font-semibold">Requested</p>
                  <p className="text-lg font-black text-slate-900 mt-0.5">{requestedQty}</p>
                </div>
                <div className="p-2.5 rounded-xl bg-blue-50 border border-blue-200">
                  <p className="text-[10px] text-blue-700 uppercase font-semibold">Available</p>
                  <p className="text-lg font-black text-blue-900 mt-0.5">{availableQty}</p>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <p className="text-[10px] text-slate-400 uppercase font-semibold">Reserved</p>
                  <p className="text-lg font-bold text-slate-700 mt-0.5">{reservedQty}</p>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <p className="text-[10px] text-slate-400 uppercase font-semibold">Damaged</p>
                  <p className="text-lg font-bold text-slate-700 mt-0.5">{damagedQty}</p>
                </div>
                <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200">
                  <p className="text-[10px] text-emerald-700 uppercase font-semibold">Usable</p>
                  <p className="text-lg font-black text-emerald-800 mt-0.5">{availableQty}</p>
                </div>
                <div className="p-2.5 rounded-xl bg-red-50 border border-red-200">
                  <p className="text-[10px] text-red-700 uppercase font-semibold">Shortage</p>
                  <p className="text-lg font-black text-red-700 mt-0.5">{shortageQty}</p>
                </div>
              </div>

              {/* Diagnosis Callout */}
              {shortageQty > 0 && (
                <div className="p-3.5 rounded-xl bg-amber-50/90 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5">
                  <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-amber-950">
                      Stock Shortage: {shortageQty} units of {requestedProduct.name}
                    </p>
                    <p className="text-amber-800 text-[11px] mt-0.5">
                      Recommendation: Allocate {availableQty} units and suggest substitute product {activeSubstitute?.name} for the remaining {shortageQty} units.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Decision Recommendation Matrix (Required in Section 9) */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Available Allocation Decisions
                </h3>
                <span className="text-[11px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                  AI Prescriptive Engine
                </span>
              </div>

              {/* Option 1 — Top Recommended Decision */}
              <div className="p-5 rounded-2xl border-2 border-indigo-600 bg-gradient-to-br from-indigo-50/60 to-white shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="h-6 w-6 rounded-full bg-indigo-600 text-white font-bold text-xs flex items-center justify-center">
                      1
                    </span>
                    <h4 className="text-sm font-bold text-indigo-950">
                      Option 1 — Partial Allocation + Substitute
                    </h4>
                  </div>
                  <span className="text-[11px] font-extrabold px-3 py-1 rounded-full bg-indigo-600 text-white shadow-2xs">
                    Recommended Decision
                  </span>
                </div>

                <p className="text-xs text-indigo-900 font-medium">
                  Allocate <strong>{availableQty} units</strong> of {requestedProduct.name} and replace the remaining <strong>{shortageQty} units</strong> with recommended substitute <strong>{activeSubstitute?.name}</strong>.
                </p>

                {/* Substitute Product Picker Box */}
                {activeSubstitute && (
                  <div className="p-3.5 rounded-xl bg-white border border-indigo-200 text-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Sparkles className="h-4 w-4 text-indigo-600" />
                        <span className="font-bold text-slate-900">{activeSubstitute.name}</span>
                      </div>
                      <span className="font-extrabold text-indigo-600 text-xs">
                        {activeSubstitute.similarity}% Similarity Score
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-600">
                      <span>In Stock: <strong className="text-emerald-600">{activeSubstitute.stock} units</strong></span>
                      <span>Price Match: <strong>{activeSubstitute.priceMatch}%</strong></span>
                      <span>Composite Score: <strong>{activeSubstitute.recommendationScore}/100</strong></span>
                    </div>
                  </div>
                )}

                <button
                  id="alloc-execute-substitute-btn"
                  onClick={handleApplySubstitute}
                  className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-colors flex items-center justify-center gap-2"
                >
                  <Sparkles className="h-4 w-4 text-amber-300" />
                  <span>Execute Recommended Allocation</span>
                </button>
              </div>

              {/* Grid of Other Strategic Options */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Option 2: Partial Only */}
                <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-2 flex flex-col justify-between">
                  <div>
                    <h5 className="text-xs font-bold text-slate-900">Option 2 — Partial Only</h5>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Allocate {availableQty} units. Hold {shortageQty} remaining units on backorder.
                    </p>
                  </div>
                  <button
                    onClick={handlePartialAllocateOnly}
                    className="w-full py-1.5 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold"
                  >
                    Allocate {availableQty} Units
                  </button>
                </div>

                {/* Option 3: Backorder */}
                <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-2 flex flex-col justify-between">
                  <div>
                    <h5 className="text-xs font-bold text-slate-900">Option 3 — Backorder All</h5>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Hold entire order ({requestedQty} units) until vendor stock arrives.
                    </p>
                  </div>
                  <button
                    onClick={handleBackorderAll}
                    className="w-full py-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold"
                  >
                    Hold on Backorder
                  </button>
                </div>

                {/* Option 4: Reorder */}
                <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-2 flex flex-col justify-between">
                  <div>
                    <h5 className="text-xs font-bold text-slate-900">Option 4 — Reorder Product</h5>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Recommended PO: {requestedProduct.recommendedReorderQty || 30} units.
                    </p>
                  </div>
                  <button
                    onClick={handleReorderProduct}
                    className="w-full py-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center justify-center gap-1"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Reorder {requestedProduct.recommendedReorderQty || 30}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="lg:col-span-8 p-12 bg-white rounded-2xl border border-slate-200 text-center text-slate-400">
            Select an order from the queue to run allocation.
          </div>
        )}
      </div>
    </div>
  );
};
