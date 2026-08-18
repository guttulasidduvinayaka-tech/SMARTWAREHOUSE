import React from 'react';
import {
  X,
  Clock,
  User,
  Shield,
  Box,
  Truck,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  MapPin,
  Barcode
} from 'lucide-react';
import { Order } from '../../types';
import { OrderTimeline } from './OrderTimeline';
import { useWarehouse } from '../../context/WarehouseContext';

interface OrderDetailModalProps {
  order: Order | null;
  isOpen: boolean;
  onClose: () => void;
  onOpenShortageModal?: (order: Order) => void;
}

export const OrderDetailModal: React.FC<OrderDetailModalProps> = ({
  order,
  isOpen,
  onClose,
  onOpenShortageModal
}) => {
  const { startPicking, startPacking, passQualityCheck, dispatchOrder } = useWarehouse();

  if (!isOpen || !order) return null;

  const getPriorityColor = (p: string) => {
    switch (p) {
      case 'CRITICAL':
        return 'bg-red-100 text-red-700 border-red-200';
      case 'HIGH':
        return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'MEDIUM':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getStatusColor = (st: string) => {
    switch (st) {
      case 'DISPATCHED':
      case 'DELIVERED':
        return 'bg-emerald-100 text-emerald-800';
      case 'READY_FOR_DISPATCH':
        return 'bg-teal-100 text-teal-800';
      case 'QUALITY_CHECK':
        return 'bg-purple-100 text-purple-800';
      case 'PACKING':
        return 'bg-sky-100 text-sky-800';
      case 'PICKING':
        return 'bg-amber-100 text-amber-800';
      case 'PARTIALLY_ALLOCATED':
      case 'EXCEPTION':
        return 'bg-red-100 text-red-800 font-bold';
      default:
        return 'bg-blue-100 text-blue-800';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div>
              <div className="flex items-center gap-2.5">
                <h3 className="text-lg font-bold text-white tracking-tight">Order {order.orderNumber}</h3>
                <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${getPriorityColor(order.priority)}`}>
                  {order.priority} ({order.priorityScore}/100)
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${getStatusColor(order.status)}`}>
                  {order.status.replace(/_/g, ' ')}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Customer: <strong className="text-slate-200">{order.customerName}</strong> ({order.customerTier})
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
          {/* Visual Lifecycle Timeline */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Autonomous Lifecycle Tracker
            </h4>
            <OrderTimeline status={order.status} isException={order.status === 'EXCEPTION'} />
          </div>

          {/* Smart Prioritization Rationale Card */}
          <div className="p-4 rounded-xl bg-indigo-50/60 border border-indigo-200 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-indigo-600" />
                <h4 className="text-xs font-bold text-indigo-950 uppercase tracking-wide">
                  Smart Priority Scoring Breakdown
                </h4>
              </div>
              <span className="text-xs font-extrabold text-indigo-700 bg-white px-2.5 py-0.5 rounded-full border border-indigo-200">
                Priority Score: {order.priorityScore}/100
              </span>
            </div>
            <p className="text-xs text-indigo-900 font-medium">{order.priorityReason}</p>
          </div>

          {/* Items Table */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Manifest Items ({order.items.length})
              </h4>
              {order.stockStatus === 'Partially In Stock' && onOpenShortageModal && (
                <button
                  onClick={() => {
                    onClose();
                    onOpenShortageModal(order);
                  }}
                  className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Launch AI Allocation Resolver</span>
                </button>
              )}
            </div>

            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200 text-[10px]">
                  <tr>
                    <th className="px-4 py-2.5">Product / SKU</th>
                    <th className="px-4 py-2.5">Location</th>
                    <th className="px-4 py-2.5 text-center">Req. Qty</th>
                    <th className="px-4 py-2.5 text-center">Allocated</th>
                    <th className="px-4 py-2.5 text-center">Picked</th>
                    <th className="px-4 py-2.5 text-right">Unit Price</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-800">
                  {order.items.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900">{item.productName}</p>
                        <p className="text-[11px] text-slate-400 font-mono">{item.sku}</p>
                        {item.substituteProductId && (
                          <div className="mt-1 flex items-center gap-1.5 text-[11px] text-indigo-700 font-medium bg-indigo-50 px-2 py-0.5 rounded w-fit">
                            <Sparkles className="h-3 w-3" />
                            <span>
                              Substituted {item.substituteQuantity} units with {item.substituteProductName}
                            </span>
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-600">
                        <div className="flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-slate-400" />
                          <span>{item.location}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center font-bold">{item.quantityRequested}</td>
                      <td className="px-4 py-3 text-center">
                        <span
                          className={`font-bold ${
                            item.quantityAllocated < item.quantityRequested
                              ? 'text-red-600'
                              : 'text-emerald-600'
                          }`}
                        >
                          {item.quantityAllocated}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center font-semibold text-slate-700">
                        {item.quantityPicked}
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-slate-900">
                        ${item.unitPrice.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Operational Progress Logs Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            {/* Picking Info */}
            <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 space-y-1.5">
              <span className="text-[10px] font-bold uppercase text-slate-400">Picking Details</span>
              <p className="text-slate-800 font-medium">
                Picker: <strong className="text-slate-900">{order.assignedPicker || 'Unassigned'}</strong>
              </p>
              {order.pickingProgress && (
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span>Pick Progress:</span>
                    <span className="font-bold text-slate-800">
                      {order.pickingProgress.pickedItems} / {order.pickingProgress.totalItems}
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-500 rounded-full"
                      style={{
                        width: `${(order.pickingProgress.pickedItems / (order.pickingProgress.totalItems || 1)) * 100}%`
                      }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Packing Info */}
            <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 space-y-1.5">
              <span className="text-[10px] font-bold uppercase text-slate-400">Packing Station</span>
              <p className="text-slate-800 font-medium">
                Packer: <strong className="text-slate-900">{order.assignedPacker || 'Unassigned'}</strong>
              </p>
              {order.packingDetails ? (
                <p className="text-[11px] text-slate-600">
                  {order.packingDetails.packageType} • Weight: {order.packingDetails.weightKg} kg
                </p>
              ) : (
                <p className="text-[11px] text-slate-400">Queued for packing bench</p>
              )}
            </div>

            {/* Quality & Dispatch Info */}
            <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 space-y-1.5">
              <span className="text-[10px] font-bold uppercase text-slate-400">Quality & Dispatch</span>
              <p className="text-slate-800 font-medium">
                QC Status:{' '}
                <span
                  className={`font-bold ${
                    order.qualityInspection?.status === 'PASSED'
                      ? 'text-emerald-600'
                      : order.qualityInspection?.status === 'FAILED'
                      ? 'text-red-600'
                      : 'text-slate-500'
                  }`}
                >
                  {order.qualityInspection?.status || 'Pending'}
                </span>
              </p>
              {order.dispatchDetails && (
                <p className="text-[11px] text-slate-600 truncate">
                  Carrier: {order.dispatchDetails.carrier} ({order.dispatchDetails.trackingNumber})
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-slate-500">
            Created: {new Date(order.createdAt).toLocaleTimeString()} • Deadline: {new Date(order.deliveryDeadline).toLocaleTimeString()}
          </div>

          <div className="flex items-center gap-2">
            {order.status === 'ALLOCATED' && (
              <button
                onClick={() => {
                  startPicking(order.id);
                  onClose();
                }}
                className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors"
              >
                Send to Picking
              </button>
            )}

            {order.status === 'PACKING' && (
              <button
                onClick={() => {
                  startPacking(order.id);
                  onClose();
                }}
                className="px-4 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold shadow-xs transition-colors"
              >
                Start Packing
              </button>
            )}

            {order.status === 'QUALITY_CHECK' && (
              <button
                onClick={() => {
                  passQualityCheck(order.id);
                  onClose();
                }}
                className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition-colors"
              >
                Pass Quality Check
              </button>
            )}

            {order.status === 'READY_FOR_DISPATCH' && (
              <button
                onClick={() => {
                  dispatchOrder(order.id, 'FedEx Express Freight');
                  onClose();
                }}
                className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition-colors"
              >
                Dispatch via FedEx
              </button>
            )}

            <button
              onClick={onClose}
              className="px-4 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-white transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
