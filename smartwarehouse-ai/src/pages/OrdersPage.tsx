import React, { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  Eye,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ArrowRight,
  HandMetal,
  Package,
  Truck,
  PlusCircle,
  FileSpreadsheet
} from 'lucide-react';
import { useWarehouse } from '../context/WarehouseContext';
import { Order, OrderPriority, OrderStatus } from '../types';
import { OrderDetailModal } from '../components/orders/OrderDetailModal';
import { ShortageResolutionModal } from '../components/decision/ShortageResolutionModal';
import { CreateOrderModal } from '../components/orders/CreateOrderModal';

export const OrdersPage: React.FC = () => {
  const { orders, startPicking, startPacking, passQualityCheck, dispatchOrder } = useWarehouse();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<string>('All');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [shortageOrder, setShortageOrder] = useState<Order | null>(null);
  const [createOrderOpen, setCreateOrderOpen] = useState(false);

  const filterTabs = [
    { label: 'All', count: orders.length },
    { label: 'Critical', count: orders.filter((o) => o.priority === 'CRITICAL').length },
    { label: 'High', count: orders.filter((o) => o.priority === 'HIGH').length },
    { label: 'Pending', count: orders.filter((o) => ['CREATED', 'PRIORITIZED', 'PARTIALLY_ALLOCATED'].includes(o.status)).length },
    { label: 'Picking', count: orders.filter((o) => o.status === 'PICKING').length },
    { label: 'Packing', count: orders.filter((o) => o.status === 'PACKING').length },
    { label: 'Ready', count: orders.filter((o) => o.status === 'READY_FOR_DISPATCH').length },
    { label: 'Dispatched', count: orders.filter((o) => ['DISPATCHED', 'IN_TRANSIT', 'DELIVERED'].includes(o.status)).length },
    { label: 'Exception', count: orders.filter((o) => o.status === 'EXCEPTION').length },
  ];

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      // Search filter
      const matchesSearch =
        order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.items.some((i) => i.productName.toLowerCase().includes(searchQuery.toLowerCase()) || i.sku.toLowerCase().includes(searchQuery.toLowerCase()));

      if (!matchesSearch) return false;

      // Status/Priority tab filter
      if (selectedFilter === 'All') return true;
      if (selectedFilter === 'Critical') return order.priority === 'CRITICAL';
      if (selectedFilter === 'High') return order.priority === 'HIGH';
      if (selectedFilter === 'Pending') return ['CREATED', 'PRIORITIZED', 'PARTIALLY_ALLOCATED'].includes(order.status);
      if (selectedFilter === 'Picking') return order.status === 'PICKING';
      if (selectedFilter === 'Packing') return order.status === 'PACKING';
      if (selectedFilter === 'Ready') return order.status === 'READY_FOR_DISPATCH';
      if (selectedFilter === 'Dispatched') return ['DISPATCHED', 'IN_TRANSIT', 'DELIVERED'].includes(order.status);
      if (selectedFilter === 'Exception') return order.status === 'EXCEPTION';

      return true;
    });
  }, [orders, searchQuery, selectedFilter]);

  const getPriorityBadge = (p: OrderPriority) => {
    switch (p) {
      case 'CRITICAL':
        return 'bg-red-100 text-red-700 border-red-200 font-extrabold';
      case 'HIGH':
        return 'bg-amber-100 text-amber-800 border-amber-200 font-bold';
      case 'MEDIUM':
        return 'bg-blue-100 text-blue-800 border-blue-200 font-semibold';
      case 'LOW':
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getStatusBadge = (st: OrderStatus) => {
    switch (st) {
      case 'DISPATCHED':
      case 'DELIVERED':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'READY_FOR_DISPATCH':
        return 'bg-teal-100 text-teal-800 border-teal-200 font-bold';
      case 'QUALITY_CHECK':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'PACKING':
        return 'bg-sky-100 text-sky-800 border-sky-200';
      case 'PICKING':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'PARTIALLY_ALLOCATED':
        return 'bg-orange-100 text-orange-800 border-orange-200 font-bold';
      case 'EXCEPTION':
        return 'bg-red-100 text-red-800 border-red-300 font-black animate-pulse';
      case 'ALLOCATED':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Order Fulfillment Pipeline
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Automated order prioritization, real-time allocation status, and lifecycle orchestration.
          </p>
        </div>

        <button
          id="orders-create-new-btn"
          onClick={() => setCreateOrderOpen(true)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition-all self-start sm:self-auto"
        >
          <PlusCircle className="h-4 w-4" />
          <span>New Warehouse Order</span>
        </button>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3">
        {/* Search Input */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by Order #, customer, SKU..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div className="text-xs text-slate-500 self-end sm:self-auto">
            Showing <strong className="text-slate-800">{filteredOrders.length}</strong> of {orders.length} orders
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
          {filterTabs.map((tab) => (
            <button
              key={tab.label}
              onClick={() => setSelectedFilter(tab.label)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                selectedFilter === tab.label
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  selectedFilter === tab.label
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-200 text-slate-700'
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Orders Master Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200 text-[10px]">
              <tr>
                <th className="px-4 py-3">Order ID</th>
                <th className="px-4 py-3">Customer & Tier</th>
                <th className="px-4 py-3">Items Manifest</th>
                <th className="px-4 py-3">Priority Score</th>
                <th className="px-4 py-3">Stock Status</th>
                <th className="px-4 py-3">Lifecycle Stage</th>
                <th className="px-4 py-3">Created / Deadline</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-800">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-slate-400">
                    No orders match your filter criteria.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => {
                  const totalUnits = order.items.reduce((s, i) => s + i.quantityRequested, 0);
                  const isShortage = order.stockStatus === 'Partially In Stock' || order.status === 'PARTIALLY_ALLOCATED';

                  return (
                    <tr key={order.id} className="hover:bg-slate-50/70 transition-colors">
                      {/* Order ID */}
                      <td className="px-4 py-3">
                        <span className="font-bold text-blue-600 hover:underline cursor-pointer" onClick={() => setSelectedOrder(order)}>
                          {order.orderNumber}
                        </span>
                        <p className="text-[10px] text-slate-400">{order.id}</p>
                      </td>

                      {/* Customer */}
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900 truncate max-w-[170px]">{order.customerName}</p>
                        <span className="text-[10px] text-slate-500">{order.customerTier}</span>
                      </td>

                      {/* Items */}
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-800 truncate max-w-[200px]">
                          {order.items[0]?.productName}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {order.items.length > 1 ? `+${order.items.length - 1} more (${totalUnits} total units)` : `${totalUnits} unit(s)`}
                        </p>
                      </td>

                      {/* Priority Score */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <span className={`text-[10px] px-2 py-0.5 rounded-full border ${getPriorityBadge(order.priority)}`}>
                            {order.priority}
                          </span>
                          <span className="font-bold text-slate-700 text-[11px]">{order.priorityScore}/100</span>
                        </div>
                      </td>

                      {/* Stock Status */}
                      <td className="px-4 py-3">
                        <span
                          className={`text-[11px] font-semibold flex items-center gap-1 ${
                            isShortage
                              ? 'text-red-600'
                              : order.stockStatus === 'Substituted'
                              ? 'text-indigo-600'
                              : 'text-emerald-700'
                          }`}
                        >
                          {isShortage && <AlertTriangle className="h-3.5 w-3.5 shrink-0" />}
                          {order.stockStatus}
                        </span>
                      </td>

                      {/* Lifecycle Stage */}
                      <td className="px-4 py-3">
                        <span className={`text-[10px] px-2.5 py-0.5 rounded-full border font-semibold ${getStatusBadge(order.status)}`}>
                          {order.status.replace(/_/g, ' ')}
                        </span>
                      </td>

                      {/* Created / Deadline */}
                      <td className="px-4 py-3 text-[11px] text-slate-500">
                        <div>Created: {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                        <div className="text-slate-700 font-medium">
                          Due: {new Date(order.deliveryDeadline).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {isShortage && (
                            <button
                              onClick={() => setShortageOrder(order)}
                              title="Smart Shortage Solver"
                              className="p-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 transition-colors"
                            >
                              <Sparkles className="h-3.5 w-3.5" />
                            </button>
                          )}

                          {order.status === 'ALLOCATED' && (
                            <button
                              onClick={() => startPicking(order.id)}
                              title="Send to Picking"
                              className="px-2.5 py-1 rounded-md bg-blue-600 hover:bg-blue-700 text-white font-semibold text-[11px] transition-colors"
                            >
                              Pick
                            </button>
                          )}

                          {order.status === 'PACKING' && (
                            <button
                              onClick={() => startPacking(order.id)}
                              title="Start Packing"
                              className="px-2.5 py-1 rounded-md bg-sky-600 hover:bg-sky-700 text-white font-semibold text-[11px] transition-colors"
                            >
                              Pack
                            </button>
                          )}

                          {order.status === 'QUALITY_CHECK' && (
                            <button
                              onClick={() => passQualityCheck(order.id)}
                              title="Pass Quality Check"
                              className="px-2.5 py-1 rounded-md bg-purple-600 hover:bg-purple-700 text-white font-semibold text-[11px] transition-colors"
                            >
                              QC Pass
                            </button>
                          )}

                          {order.status === 'READY_FOR_DISPATCH' && (
                            <button
                              onClick={() => dispatchOrder(order.id, 'FedEx Express')}
                              title="Dispatch Carrier"
                              className="px-2.5 py-1 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-[11px] transition-colors"
                            >
                              Dispatch
                            </button>
                          )}

                          <button
                            onClick={() => setSelectedOrder(order)}
                            className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600 transition-colors"
                            title="View Full Order Timeline"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      {selectedOrder && (
        <OrderDetailModal
          order={selectedOrder}
          isOpen={!!selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onOpenShortageModal={(o) => setShortageOrder(o)}
        />
      )}

      {shortageOrder && (
        <ShortageResolutionModal
          order={shortageOrder}
          isOpen={!!shortageOrder}
          onClose={() => setShortageOrder(null)}
        />
      )}

      {createOrderOpen && (
        <CreateOrderModal
          isOpen={createOrderOpen}
          onClose={() => setCreateOrderOpen(false)}
        />
      )}
    </div>
  );
};
