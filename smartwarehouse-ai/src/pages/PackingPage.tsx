import React, { useState } from 'react';
import {
  Package,
  Scale,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Play,
  Check,
  ShieldAlert,
  ArrowRight,
  Box
} from 'lucide-react';
import { useWarehouse } from '../context/WarehouseContext';
import { Order, PackageType } from '../types';
import { DecisionEngine } from '../services/decisionEngine';

export const PackingPage: React.FC = () => {
  const { orders, startPacking, completePacking, reportPickingIssue } = useWarehouse();

  const [issueModalOrder, setIssueModalOrder] = useState<Order | null>(null);
  const [issueType, setIssueType] = useState<string>('Damaged Item');
  const [issueNotes, setIssueNotes] = useState<string>('Item has scratches on finish.');

  const packingOrders = orders.filter((o) => ['PACKING', 'QUALITY_CHECK'].includes(o.status));

  const handleReportIssue = (e: React.FormEvent) => {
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
            Packing & Packaging Benches
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Smart containerization, dimensional weight calculation, and dunnage optimization.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-sky-50 border border-sky-200 text-sky-800 flex items-center gap-1.5">
            <Package className="h-4 w-4 text-sky-600" />
            <span>{orders.filter((o) => o.status === 'PACKING').length} Queued for Packaging</span>
          </span>
        </div>
      </div>

      {/* Packing Stations Table */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {packingOrders.length === 0 ? (
          <div className="col-span-3 p-12 bg-white rounded-2xl border border-slate-200 text-center text-slate-400">
            No orders queued at packing benches. All completed orders are staged or dispatched!
          </div>
        ) : (
          packingOrders.map((order) => {
            const isQualityReady = order.status === 'QUALITY_CHECK';
            const totalItemsCount = order.items.reduce(
              (s, i) => s + (i.quantityAllocated || i.quantityRequested),
              0
            );

            // Compute smart packaging recommendation
            const packagingRec = DecisionEngine.recommendPackaging(order.items);
            const estWeight = order.packingDetails?.weightKg || packagingRec.estimatedWeightKg;

            return (
              <div
                key={order.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between space-y-4"
              >
                {/* Station Card Header */}
                <div>
                  <div className="flex items-center justify-between mb-2">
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

                  <p className="text-xs font-semibold text-slate-900">{order.customerName}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {order.items.length} unique SKU line(s) • {totalItemsCount} total units
                  </p>
                </div>

                {/* AI Box Recommendation Callout */}
                <div className="p-3.5 rounded-xl bg-indigo-50/70 border border-indigo-200 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 font-bold text-indigo-950">
                      <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
                      <span>Smart Box Selection</span>
                    </div>
                    <span className="text-[10px] font-extrabold px-1.5 py-0.2 rounded bg-indigo-200/80 text-indigo-900">
                      {order.packingDetails?.packageType || packagingRec.packageType}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-indigo-900/80">
                    <span>Est. Scale Weight:</span>
                    <strong className="text-indigo-950">
                      {estWeight} kg
                    </strong>
                  </div>

                  <div className="text-[11px] text-indigo-800 font-medium">
                    Recommended Dunnage: Anti-static bubble cushion + reinforced tape
                  </div>
                </div>

                {/* Items in Box List */}
                <div className="border-t border-slate-100 pt-3 space-y-1 text-xs">
                  <p className="text-[10px] font-bold uppercase text-slate-400">Carton Manifest</p>
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-slate-700 text-[11px]">
                      <span className="truncate max-w-[190px]">{item.productName}</span>
                      <strong className="text-slate-900">x{item.quantityAllocated || item.quantityRequested}</strong>
                    </div>
                  ))}
                </div>

                {/* Actions */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                  {!isQualityReady ? (
                    <button
                      onClick={() => completePacking(order.id, packagingRec.packageType, estWeight)}
                      className="flex-1 py-2 px-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold shadow-xs transition-colors flex items-center justify-center gap-1.5"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>Finish Box & Seal</span>
                    </button>
                  ) : (
                    <div className="flex-1 py-2 px-3 rounded-xl bg-purple-50 text-purple-700 border border-purple-200 text-center text-xs font-bold">
                      Staged for Quality Inspection
                    </div>
                  )}

                  <button
                    onClick={() => {
                      setIssueModalOrder(order);
                      setIssueType('Damaged Item');
                    }}
                    className="p-2 rounded-xl border border-slate-200 hover:bg-red-50 hover:text-red-600 text-slate-500 transition-colors"
                    title="Report Packaging Discrepancy"
                  >
                    <AlertTriangle className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Exception Modal */}
      {issueModalOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900">
              Report Packing Issue — Order {issueModalOrder.orderNumber}
            </h3>

            <form onSubmit={handleReportIssue} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider text-[11px] mb-1">
                  Issue Classification
                </label>
                <select
                  value={issueType}
                  onChange={(e) => setIssueType(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg font-medium"
                >
                  <option value="Damaged Item">Damaged / Broken Product</option>
                  <option value="Missing Item">Item Missing from Pick Tote</option>
                  <option value="Packing Delay">Customs / Barcode Label Printing Failure</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider text-[11px] mb-1">
                  Bench Operator Notes
                </label>
                <textarea
                  rows={3}
                  value={issueNotes}
                  onChange={(e) => setIssueNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg font-medium"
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
                  Log Exception
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
