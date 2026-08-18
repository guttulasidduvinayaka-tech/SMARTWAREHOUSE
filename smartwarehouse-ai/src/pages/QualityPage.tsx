import React, { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  ShieldCheck,
  Barcode,
  Package,
  Layers,
  AlertTriangle,
  FileCheck,
  Check,
  X
} from 'lucide-react';
import { useWarehouse } from '../context/WarehouseContext';
import { Order } from '../types';

export const QualityPage: React.FC = () => {
  const { orders, passQualityCheck, failQualityCheck } = useWarehouse();

  const [failModalOrder, setFailModalOrder] = useState<Order | null>(null);
  const [failReason, setFailReason] = useState<string>('Barcode unreadable by scanner');

  const qcOrders = orders.filter((o) => ['QUALITY_CHECK', 'READY_FOR_DISPATCH'].includes(o.status));

  const handleFailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!failModalOrder) return;
    failQualityCheck(failModalOrder.id, failReason);
    setFailModalOrder(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Quality Assurance & Verification
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            4-point pre-shipment inspection: quantity accuracy, carton integrity, and barcode scanning.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-purple-50 border border-purple-200 text-purple-800 flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-purple-600" />
            <span>{orders.filter((o) => o.status === 'QUALITY_CHECK').length} Pending Inspection</span>
          </span>
        </div>
      </div>

      {/* QC Inspection Queue */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {qcOrders.length === 0 ? (
          <div className="col-span-2 p-12 bg-white rounded-2xl border border-slate-200 text-center text-slate-400">
            No orders awaiting QA inspection.
          </div>
        ) : (
          qcOrders.map((order) => {
            const isPassed = order.status === 'READY_FOR_DISPATCH';

            return (
              <div
                key={order.id}
                className={`bg-white rounded-2xl border p-5 shadow-xs space-y-4 ${
                  isPassed ? 'border-emerald-200 bg-emerald-50/20' : 'border-slate-200'
                }`}
              >
                {/* Card Header */}
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-extrabold text-blue-600">{order.orderNumber}</span>
                      <span className="text-xs font-bold text-slate-800">({order.customerTier})</span>
                    </div>
                    <p className="text-xs text-slate-500">Customer: {order.customerName}</p>
                  </div>

                  <span
                    className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full ${
                      isPassed ? 'bg-emerald-100 text-emerald-800' : 'bg-purple-100 text-purple-800'
                    }`}
                  >
                    {isPassed ? 'QC VERIFIED & READY' : 'AWAITING QA'}
                  </span>
                </div>

                {/* 4-Point Inspection Checklist UI */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5 text-xs">
                  <h4 className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                    4-Point Quality Protocol
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-700">
                    <div className="flex items-center gap-2 p-2 rounded-lg bg-white border border-slate-200/80">
                      <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                      <span>1. Product Qty Count Verified</span>
                    </div>
                    <div className="flex items-center gap-2 p-2 rounded-lg bg-white border border-slate-200/80">
                      <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                      <span>2. Physical Condition Undamaged</span>
                    </div>
                    <div className="flex items-center gap-2 p-2 rounded-lg bg-white border border-slate-200/80">
                      <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                      <span>3. Packaging Seal & Dunnage OK</span>
                    </div>
                    <div className="flex items-center gap-2 p-2 rounded-lg bg-white border border-slate-200/80">
                      <Barcode className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                      <span>4. Barcode Scan Matches Manifest</span>
                    </div>
                  </div>
                </div>

                {/* Package Snapshot */}
                <div className="flex items-center justify-between text-xs text-slate-600 px-1">
                  <span>
                    Container: <strong>{order.packingDetails?.packageType || 'Medium Box'}</strong>
                  </span>
                  <span>
                    Scale Weight: <strong>{order.packingDetails?.weightKg || 3.2} kg</strong>
                  </span>
                </div>

                {/* Decision Actions */}
                {!isPassed ? (
                  <div className="pt-2 border-t border-slate-100 flex items-center gap-2.5">
                    <button
                      onClick={() => passQualityCheck(order.id)}
                      className="flex-1 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors flex items-center justify-center gap-1.5"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>PASS — Route to Dispatch</span>
                    </button>

                    <button
                      onClick={() => setFailModalOrder(order)}
                      className="py-2 px-3 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold transition-colors flex items-center gap-1"
                    >
                      <XCircle className="h-4 w-4" />
                      <span>FAIL Inspection</span>
                    </button>
                  </div>
                ) : (
                  <div className="p-2.5 rounded-xl bg-emerald-100/60 border border-emerald-300 text-emerald-950 text-xs font-semibold text-center">
                    Passed by Lead QA Inspector. Staged at Dispatch Dock D-02.
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* QC Failure Reason Modal */}
      {failModalOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md p-6 space-y-4">
            <div className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="h-5 w-5" />
              <h3 className="text-base font-bold text-slate-900">
                Flag QC Failure — {failModalOrder.orderNumber}
              </h3>
            </div>

            <form onSubmit={handleFailSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider text-[11px] mb-1">
                  Rejection Reason
                </label>
                <select
                  value={failReason}
                  onChange={(e) => setFailReason(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg font-medium"
                >
                  <option value="Barcode unreadable by scanner">Barcode unreadable / damaged label</option>
                  <option value="Wrong item SKU packed">Wrong SKU inside container</option>
                  <option value="Missing item in carton">Item quantity short of packing slip</option>
                  <option value="Product crushed or scratched">Product crushed or scratched during pack</option>
                  <option value="Insufficient dunnage / loose fragile item">Inadequate protective dunnage</option>
                </select>
              </div>

              <p className="text-[11px] text-slate-500">
                Failing inspection will immediately pull this order from dispatch staging, update its status to
                EXCEPTION, and log a critical ticket in the Exception Center.
              </p>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setFailModalOrder(null)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold"
                >
                  Confirm Rejection & Route to Exceptions
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
