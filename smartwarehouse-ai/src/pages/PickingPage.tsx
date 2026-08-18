import React, { useState } from 'react';
import {
  HandMetal,
  Users,
  CheckCircle2,
  AlertTriangle,
  Play,
  Check,
  Plus,
  MapPin,
  Barcode,
  Sparkles,
  Layers,
  ArrowRight,
  Maximize2,
  FileText
} from 'lucide-react';
import { useWarehouse } from '../context/WarehouseContext';
import { Order, Product } from '../types';
import { ProductDetailModal } from '../components/products/ProductDetailModal';

export const PickingPage: React.FC = () => {
  const {
    products,
    orders,
    pickers,
    startPicking,
    updatePickProgress,
    completePicking,
    reportPickingIssue,
    rebalancePickers
  } = useWarehouse();

  const [issueModalOrder, setIssueModalOrder] = useState<Order | null>(null);
  const [issueType, setIssueType] = useState<string>('Damaged Item');
  const [issueNotes, setIssueNotes] = useState<string>('Found torn carton on shelf.');
  const [detailModalOpen, setDetailModalOpen] = useState<boolean>(false);
  const [detailModalProduct, setDetailModalProduct] = useState<Product | null>(null);

  // Filter orders that are ready to pick or actively picking
  const pickingOrders = orders.filter((o) =>
    ['ALLOCATED', 'PARTIALLY_ALLOCATED', 'PICKING'].includes(o.status)
  );

  const activePicksCount = orders.filter((o) => o.status === 'PICKING').length;
  const queuedPicksCount = orders.filter((o) => o.status === 'ALLOCATED').length;
  const availablePickers = pickers.filter((p) => p.status === 'AVAILABLE');

  const handleReportIssueSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!issueModalOrder) return;
    reportPickingIssue(issueModalOrder.id, issueType, issueNotes);
    setIssueModalOrder(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Warehouse Picking Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Manage active pick waves, aisle navigation, item verification, and zone staff.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 flex items-center gap-1.5">
            <HandMetal className="h-4 w-4 text-amber-600" />
            <span>{activePicksCount} Active Waves</span>
          </span>
        </div>
      </div>

      {/* Picker Team Roster Banner */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-blue-600" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Active Pickers on Floor ({pickers.length})
            </h3>
          </div>
          <span className="text-xs text-slate-500 font-medium">
            {availablePickers.length} Available for assignment
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {pickers.map((p) => (
            <div
              key={p.id}
              className={`p-3 rounded-lg border text-xs ${
                p.status === 'PICKING'
                  ? 'bg-amber-50/50 border-amber-200'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-slate-900">{p.name}</span>
                <span
                  className={`text-[9px] font-extrabold px-1.5 py-0.2 rounded-full ${
                    p.status === 'PICKING' ? 'bg-amber-500 text-white' : 'bg-emerald-500 text-white'
                  }`}
                >
                  {p.status}
                </span>
              </div>
              <p className="text-[11px] text-slate-500">{p.currentZone}</p>
              <div className="flex justify-between text-[10px] text-slate-600 mt-2 pt-1.5 border-t border-slate-200/60">
                <span>{p.completedTasksToday} picks</span>
                <span className="font-bold text-blue-600">{p.picksPerHour}/hr</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Picking Tasks Stream */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Picking Queue & Active Waves ({pickingOrders.length})
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pickingOrders.length === 0 ? (
            <div className="col-span-2 p-12 bg-white rounded-xl border border-slate-200 text-center text-slate-400">
              No orders waiting in picking queue.
            </div>
          ) : (
            pickingOrders.map((order) => {
              const isPicking = order.status === 'PICKING';
              const targetItem = order.items[0];
              const totalItems =
                order.pickingProgress?.totalItems ||
                order.items.reduce((s, i) => s + (i.quantityAllocated || i.quantityRequested), 0);
              const pickedItems = order.pickingProgress?.pickedItems || 0;
              const percent = Math.round((pickedItems / (totalItems || 1)) * 100);

              return (
                <div
                  key={order.id}
                  className={`p-5 rounded-2xl border transition-all ${
                    isPicking
                      ? 'bg-white border-amber-300 ring-2 ring-amber-400/20 shadow-xs'
                      : 'bg-white border-slate-200'
                  }`}
                >
                  {/* Task Card Header */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-extrabold text-blue-600">{order.orderNumber}</span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          order.priority === 'CRITICAL'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {order.priority}
                      </span>
                    </div>

                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isPicking ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {isPicking ? 'IN PROGRESS' : 'READY TO START'}
                    </span>
                  </div>

                  <p className="text-xs text-slate-500 mb-2">Customer: {order.customerName}</p>

                  {/* Item Location Callout Box with Visual Thumbnail */}
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs mb-4">
                    <div className="flex items-center gap-3">
                      {/* Product Thumbnail */}
                      {(() => {
                        const prod = products.find((p) => p.id === targetItem?.productId || p.sku === targetItem?.sku);
                        return (
                          <>
                            <div
                              onClick={() => {
                                if (prod) {
                                  setDetailModalProduct(prod);
                                  setDetailModalOpen(true);
                                }
                              }}
                              className="h-12 w-12 rounded-lg bg-white border border-slate-200 overflow-hidden shrink-0 relative group cursor-pointer hover:ring-2 hover:ring-blue-500 transition-all"
                              title="Click to visually inspect product packaging & specs"
                            >
                              <img
                                src={prod?.imageUrl || 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=150&auto=format&fit=crop&q=60'}
                                alt={targetItem?.productName || 'Product'}
                                className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                                referrerPolicy="no-referrer"
                              />
                              <div className="absolute inset-0 bg-slate-900/30 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                <Maximize2 className="h-3.5 w-3.5 text-white" />
                              </div>
                            </div>

                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-1">
                                <p className="font-bold text-slate-900 truncate">{targetItem?.productName}</p>
                                <span className="font-extrabold text-slate-900 text-sm shrink-0">
                                  Qty: {targetItem?.quantityAllocated || targetItem?.quantityRequested}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-500 font-mono">SKU: {targetItem?.sku}</p>
                            </div>
                          </>
                        );
                      })()}
                    </div>

                    <div className="flex items-center justify-between pt-1 border-t border-slate-200 text-[11px] font-semibold text-blue-700">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                        <span>{targetItem?.location || 'Zone A - Shelf A-12'}</span>
                      </div>
                      {(() => {
                        const prod = products.find((p) => p.id === targetItem?.productId || p.sku === targetItem?.sku);
                        if (!prod) return null;
                        return (
                          <button
                            type="button"
                            onClick={() => {
                              setDetailModalProduct(prod);
                              setDetailModalOpen(true);
                            }}
                            className="text-[10px] font-bold text-slate-600 hover:text-blue-600 flex items-center gap-1 bg-white px-2 py-0.5 rounded border border-slate-200"
                          >
                            <FileText className="h-2.5 w-2.5" />
                            <span>Specs & Photos</span>
                          </button>
                        );
                      })()}
                    </div>
                  </div>

                  {/* Picking Progress Bar */}
                  {isPicking && (
                    <div className="space-y-1.5 mb-4">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-slate-600">Pick Progress:</span>
                        <span className="font-bold text-slate-900">
                          {pickedItems} / {totalItems} items picked ({percent}%)
                        </span>
                      </div>
                      <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-amber-500 rounded-full transition-all duration-300"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Actions Toolbar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                    {!isPicking ? (
                      <button
                        onClick={() => startPicking(order.id)}
                        className="w-full py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition-colors flex items-center justify-center gap-1.5"
                      >
                        <Play className="h-3.5 w-3.5 fill-white" />
                        <span>Start Picking Wave</span>
                      </button>
                    ) : (
                      <>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => updatePickProgress(order.id, 1)}
                            className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold flex items-center gap-1 shadow-2xs"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            <span>Scan +1</span>
                          </button>

                          <button
                            onClick={() => completePicking(order.id)}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1 shadow-2xs"
                          >
                            <Check className="h-3.5 w-3.5" />
                            <span>Complete Wave</span>
                          </button>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => {
                              setIssueModalOrder(order);
                              setIssueType('Missing Item');
                            }}
                            className="px-2 py-1.5 rounded-lg border border-slate-300 hover:bg-red-50 hover:text-red-600 text-slate-600 text-[11px] font-medium transition-colors"
                          >
                            Report Issue
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Report Picking Issue Modal */}
      {issueModalOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900">
              Report Picking Exception — Order {issueModalOrder.orderNumber}
            </h3>

            <form onSubmit={handleReportIssueSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider text-[11px] mb-1">
                  Issue Type
                </label>
                <select
                  value={issueType}
                  onChange={(e) => setIssueType(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg font-medium"
                >
                  <option value="Missing Item">Missing Item in Shelf Bin</option>
                  <option value="Damaged Item">Damaged Item / Crushed Packaging</option>
                  <option value="Wrong Product">Wrong SKU in Bin Location</option>
                  <option value="Wrong Quantity">Physical Count Discrepancy</option>
                  <option value="Picking Delay">Aisle Access Congestion Delay</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider text-[11px] mb-1">
                  Floor Supervisor Notes
                </label>
                <textarea
                  rows={3}
                  value={issueNotes}
                  onChange={(e) => setIssueNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg font-medium focus:bg-white"
                  placeholder="Describe location details or packaging condition..."
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIssueModalOrder(null)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold"
                >
                  Submit Exception to Center
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Full Product Specifications & 360 Gallery Dossier Modal */}
      <ProductDetailModal
        product={detailModalProduct}
        isOpen={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
      />
    </div>
  );
};
