import React, { useState } from 'react';
import {
  Truck,
  Package,
  CheckCircle2,
  Clock,
  MapPin,
  ExternalLink,
  Barcode,
  Sparkles,
  ShieldCheck,
  Send,
  Boxes
} from 'lucide-react';
import { useWarehouse } from '../context/WarehouseContext';
import { OrderTimeline } from '../components/orders/OrderTimeline';
import { Order } from '../types';

export const DispatchPage: React.FC = () => {
  const { orders, dispatchOrder } = useWarehouse();

  const [selectedCarrier, setSelectedCarrier] = useState<string>('FedEx Express Freight');

  const dispatchOrders = orders.filter((o) =>
    ['READY_FOR_DISPATCH', 'DISPATCHED', 'IN_TRANSIT', 'DELIVERED'].includes(o.status)
  );

  const readyToDispatch = orders.filter((o) => o.status === 'READY_FOR_DISPATCH');
  const alreadyDispatched = orders.filter((o) => ['DISPATCHED', 'IN_TRANSIT', 'DELIVERED'].includes(o.status));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Carrier Logistics & Dispatch Dock
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Dock bay scheduling, automated Bill of Lading, carrier tracking, and courier handoffs.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-1.5">
            <Truck className="h-4 w-4 text-emerald-600" />
            <span>{readyToDispatch.length} Orders Ready for Carrier Pickup</span>
          </div>
        </div>
      </div>

      {/* Dock Staging & Ready Orders */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Staged at Outbound Dock D-02 ({readyToDispatch.length})
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {readyToDispatch.length === 0 ? (
            <div className="col-span-2 p-8 bg-white rounded-2xl border border-slate-200 text-center text-slate-400 text-xs">
              No orders staged for dispatch at this moment.
            </div>
          ) : (
            readyToDispatch.map((order) => (
              <div
                key={order.id}
                className="bg-white rounded-2xl border-2 border-emerald-500/30 p-5 shadow-xs space-y-4"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-base font-extrabold text-blue-600">{order.orderNumber}</span>
                      <span className="text-xs font-bold text-slate-900">{order.customerName}</span>
                    </div>
                    <p className="text-xs text-slate-500">{order.customerTier}</p>
                  </div>

                  <span className="text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 uppercase">
                    Ready to Ship
                  </span>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                  <div className="flex justify-between text-slate-600">
                    <span>Package:</span>
                    <strong className="text-slate-900">{order.packingDetails?.packageType || 'Medium Box'}</strong>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Total Weight:</span>
                    <strong className="text-slate-900">{order.packingDetails?.weightKg || 4.2} kg</strong>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>QA Seal:</span>
                    <strong className="text-emerald-600">Passed by Quality Inspector</strong>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-2 pt-2 border-t border-slate-100">
                  <select
                    value={selectedCarrier}
                    onChange={(e) => setSelectedCarrier(e.target.value)}
                    className="w-full sm:w-auto flex-1 px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl font-medium focus:bg-white focus:outline-none"
                  >
                    <option value="FedEx Express Freight">FedEx Express Freight (Priority)</option>
                    <option value="UPS Worldwide Express">UPS Worldwide Express</option>
                    <option value="DHL Express International">DHL Express International</option>
                    <option value="Amazon Logistics Linehaul">Amazon Logistics Linehaul</option>
                  </select>

                  <button
                    onClick={() => dispatchOrder(order.id, selectedCarrier)}
                    className="w-full sm:w-auto px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-all flex items-center justify-center gap-1.5"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>Dispatch Carrier</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Dispatched & In-Transit Manifest */}
      <div className="space-y-3 pt-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Dispatched & In-Transit Active Shipments ({alreadyDispatched.length})
        </h3>

        <div className="space-y-3">
          {alreadyDispatched.map((order) => (
            <div
              key={order.id}
              className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center font-bold">
                    <Truck className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900">{order.orderNumber}</span>
                      <span className="text-xs text-slate-500">• {order.customerName}</span>
                    </div>
                    <p className="text-xs text-slate-600 font-mono mt-0.5">
                      Carrier: <strong className="text-slate-900">{order.dispatchDetails?.carrier || 'FedEx'}</strong> • Tracking: <span className="text-blue-600 font-bold">{order.dispatchDetails?.trackingNumber || 'TRK-982314'}</span>
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] font-bold uppercase px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
                    {order.status}
                  </span>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Dispatched: {order.dispatchDetails?.dispatchedAt ? new Date(order.dispatchDetails.dispatchedAt).toLocaleTimeString() : 'Recently'}
                  </p>
                </div>
              </div>

              {/* Progress Timeline */}
              <div className="pt-2">
                <OrderTimeline status={order.status} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
