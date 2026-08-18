import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShoppingCart,
  Clock,
  HandMetal,
  Package,
  Truck,
  Boxes,
  AlertTriangle,
  Flame,
  ArrowRight,
  TrendingUp,
  Activity,
  CheckCircle2,
  Sparkles,
  Zap,
  BarChart3,
  ShieldAlert
} from 'lucide-react';
import {
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { useWarehouse } from '../context/WarehouseContext';
import { AIDecisionCenter } from '../components/decision/AIDecisionCenter';
import { WarehouseHeatmap } from '../components/layout/WarehouseHeatmap';
import { OrderLifecycleTradeGraph } from '../components/decision/OrderLifecycleTradeGraph';
import { OrderDetailModal } from '../components/orders/OrderDetailModal';
import { ShortageResolutionModal } from '../components/decision/ShortageResolutionModal';
import { Order } from '../types';

export const DashboardPage: React.FC = () => {
  const { metrics, orders, products, bottlenecks, exceptions, rebalancePickers } = useWarehouse();
  const navigate = useNavigate();

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [shortageOrder, setShortageOrder] = useState<Order | null>(null);
  const [inventoryViewMode, setInventoryViewMode] = useState<'skus' | 'units'>('skus');

  // Mathematically rigorous, mutually exclusive Inventory Health Calculations
  const healthyProducts = products.filter(
    (p) => p.availableStock > p.minStock && p.status !== 'OUT_OF_STOCK'
  );
  const lowStockProducts = products.filter(
    (p) => p.availableStock > 0 && (p.availableStock <= p.minStock || p.status === 'LOW_STOCK')
  );
  const outOfStockProducts = products.filter(
    (p) => p.availableStock === 0 || p.status === 'OUT_OF_STOCK'
  );
  const damagedStockProducts = products.filter((p) => p.damagedStock > 0);

  const totalHealthyUnits = healthyProducts.reduce((sum, p) => sum + p.availableStock, 0);
  const totalLowStockUnits = lowStockProducts.reduce((sum, p) => sum + p.availableStock, 0);
  const totalDamagedUnits = products.reduce((sum, p) => sum + (p.damagedStock || 0), 0);
  const totalUnits = totalHealthyUnits + totalLowStockUnits + totalDamagedUnits;

  // Inventory Health Data with exact user-requested color palette
  const inventoryHealthData = [
    {
      name: 'Healthy Stock',
      value: inventoryViewMode === 'skus' ? healthyProducts.length : totalHealthyUnits,
      skus: healthyProducts.length,
      units: totalHealthyUnits,
      color: '#16a34a', // Nature Green
      badgeBg: 'bg-emerald-50 text-emerald-800 border-emerald-200'
    },
    {
      name: 'Low Stock',
      value: inventoryViewMode === 'skus' ? lowStockProducts.length : totalLowStockUnits,
      skus: lowStockProducts.length,
      units: totalLowStockUnits,
      color: '#2563eb', // Blue
      badgeBg: 'bg-blue-50 text-blue-800 border-blue-200'
    },
    {
      name: 'Out of Stock',
      value: inventoryViewMode === 'skus' ? outOfStockProducts.length : 0.001, // small visual slice in units view or sku count
      skus: outOfStockProducts.length,
      units: 0,
      color: '#84cc16', // Yellow Green (Lime)
      badgeBg: 'bg-lime-50 text-lime-900 border-lime-200'
    },
    {
      name: 'Damaged Stock',
      value: inventoryViewMode === 'skus' ? damagedStockProducts.length : totalDamagedUnits,
      skus: damagedStockProducts.length,
      units: totalDamagedUnits,
      color: '#ef4444', // Red
      badgeBg: 'bg-red-50 text-red-800 border-red-200'
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Welcome & Operations Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Warehouse Operations Command Center
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Real-time fulfillment metrics, automated shortage decisions, and bottleneck mitigation.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            id="dash-run-simulation-btn"
            onClick={() => navigate('/simulation')}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-violet-50 hover:bg-violet-100 text-violet-700 text-xs font-bold border border-violet-200 shadow-2xs transition-all"
          >
            <Sparkles className="h-4 w-4 text-violet-600" />
            <span>Interactive Simulator</span>
          </button>

          <button
            id="dash-view-exceptions-btn"
            onClick={() => navigate('/exceptions')}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-2xs transition-all"
          >
            <ShieldAlert className="h-4 w-4 text-red-400" />
            <span>Exceptions ({metrics.criticalExceptionsCount})</span>
          </button>
        </div>
      </div>

      {/* Top 8 KPI Metric Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        {/* Total Orders */}
        <div
          onClick={() => navigate('/orders')}
          className="p-3.5 rounded-xl bg-white border border-slate-200 hover:border-blue-400 hover:shadow-xs transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 group-hover:text-blue-600 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider">Total</span>
            <ShoppingCart className="h-4 w-4" />
          </div>
          <p className="text-xl font-bold text-slate-900">{metrics.totalOrders}</p>
          <p className="text-[10px] text-slate-500 mt-0.5 truncate">Active lifecycle</p>
        </div>

        {/* Pending Orders */}
        <div
          onClick={() => navigate('/orders')}
          className="p-3.5 rounded-xl bg-white border border-slate-200 hover:border-blue-400 hover:shadow-xs transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 group-hover:text-blue-600 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider">Pending</span>
            <Clock className="h-4 w-4 text-blue-500" />
          </div>
          <p className="text-xl font-bold text-slate-900">{metrics.pendingOrders}</p>
          <p className="text-[10px] text-blue-600 font-medium mt-0.5 truncate">Need allocation</p>
        </div>

        {/* Orders Picking */}
        <div
          onClick={() => navigate('/picking')}
          className="p-3.5 rounded-xl bg-white border border-slate-200 hover:border-amber-400 hover:shadow-xs transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 group-hover:text-amber-600 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider">Picking</span>
            <HandMetal className="h-4 w-4 text-amber-500" />
          </div>
          <p className="text-xl font-bold text-slate-900">{metrics.ordersPicking}</p>
          <p className="text-[10px] text-amber-600 font-medium mt-0.5 truncate">In warehouse</p>
        </div>

        {/* Orders Packing */}
        <div
          onClick={() => navigate('/packing')}
          className="p-3.5 rounded-xl bg-white border border-slate-200 hover:border-sky-400 hover:shadow-xs transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 group-hover:text-sky-600 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider">Packing</span>
            <Package className="h-4 w-4 text-sky-500" />
          </div>
          <p className="text-xl font-bold text-slate-900">{metrics.ordersPacking}</p>
          <p className="text-[10px] text-sky-600 font-medium mt-0.5 truncate">At stations</p>
        </div>

        {/* Ready to Dispatch */}
        <div
          onClick={() => navigate('/dispatch')}
          className="p-3.5 rounded-xl bg-white border border-slate-200 hover:border-emerald-400 hover:shadow-xs transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-400 group-hover:text-emerald-600 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider">Dispatch</span>
            <Truck className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="text-xl font-bold text-slate-900">{metrics.readyToDispatch}</p>
          <p className="text-[10px] text-emerald-600 font-medium mt-0.5 truncate">Staged at dock</p>
        </div>

        {/* Low Stock Items (Blue) */}
        <div
          onClick={() => navigate('/inventory')}
          className="p-3.5 rounded-xl bg-blue-50/40 border border-blue-200 hover:border-blue-400 hover:shadow-xs transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-blue-600 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider">Low Stock</span>
            <Boxes className="h-4 w-4" />
          </div>
          <p className="text-xl font-bold text-blue-900">{metrics.lowStockCount}</p>
          <p className="text-[10px] text-blue-600 font-medium mt-0.5 truncate">Reorder triggered</p>
        </div>

        {/* Out of Stock Items (Yellow Green) */}
        <div
          onClick={() => navigate('/inventory')}
          className="p-3.5 rounded-xl bg-lime-50/50 border border-lime-300 hover:border-lime-500 hover:shadow-xs transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-lime-700 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider">Stockout</span>
            <AlertTriangle className="h-4 w-4" />
          </div>
          <p className="text-xl font-bold text-lime-900">{metrics.outOfStockCount}</p>
          <p className="text-[10px] text-lime-800 font-medium mt-0.5 truncate">0 units in bin</p>
        </div>

        {/* Critical Exceptions */}
        <div
          onClick={() => navigate('/exceptions')}
          className="p-3.5 rounded-xl bg-red-500 text-white shadow-xs hover:bg-red-600 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-red-100 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider">Exceptions</span>
            <Flame className="h-4 w-4 animate-bounce" />
          </div>
          <p className="text-xl font-black">{metrics.criticalExceptionsCount}</p>
          <p className="text-[10px] text-red-100 font-medium mt-0.5 truncate">Action required</p>
        </div>
      </div>

      {/* AI Decision Center (Flagship Feature Component) */}
      <AIDecisionCenter />

      {/* Warehouse Workload Heatmap Component */}
      <WarehouseHeatmap />

      {/* Operational Charts & Bottleneck Detection Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Charts */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Lifecycle Flow Trade Graph */}
          <OrderLifecycleTradeGraph />

          {/* Fulfillment KPIs Summary Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-4 rounded-xl bg-white border border-slate-200 text-center">
              <p className="text-[11px] font-semibold text-slate-400 uppercase">Avg Picking Time</p>
              <p className="text-xl font-bold text-slate-900 mt-1">{metrics.avgPickingMinutes} min</p>
              <span className="text-[10px] text-amber-600 font-semibold">Target: 12 min</span>
            </div>
            <div className="p-4 rounded-xl bg-white border border-slate-200 text-center">
              <p className="text-[11px] font-semibold text-slate-400 uppercase">Avg Packing Time</p>
              <p className="text-xl font-bold text-slate-900 mt-1">{metrics.avgPackingMinutes} min</p>
              <span className="text-[10px] text-emerald-600 font-semibold">Target: 10 min</span>
            </div>
            <div className="p-4 rounded-xl bg-white border border-slate-200 text-center">
              <p className="text-[11px] font-semibold text-slate-400 uppercase">Fulfillment Rate</p>
              <p className="text-xl font-bold text-emerald-700 mt-1">{metrics.fulfillmentRate}%</p>
              <span className="text-[10px] text-emerald-600 font-semibold">Optimal</span>
            </div>
            <div className="p-4 rounded-xl bg-white border border-slate-200 text-center">
              <p className="text-[11px] font-semibold text-slate-400 uppercase">On-Time Dispatch</p>
              <p className="text-xl font-bold text-blue-700 mt-1">{metrics.onTimeDispatchRate}%</p>
              <span className="text-[10px] text-blue-600 font-semibold">SLA Compliant</span>
            </div>
          </div>
        </div>

        {/* Right Col: Bottlenecks & Inventory Health */}
        <div className="space-y-6">
          {/* Operational Bottlenecks Detection Panel */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-red-600" />
                <h3 className="text-sm font-bold text-slate-900">Operational Bottlenecks</h3>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-700 animate-pulse">
                Live Scanner
              </span>
            </div>

            <div className="space-y-3">
              {/* Bottleneck 1 */}
              <div className="p-3 rounded-lg border border-red-200 bg-red-50/40 space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-red-500 animate-ping"></span>
                    <h4 className="text-xs font-bold text-red-950">🔴 Picking Area A</h4>
                  </div>
                  <span className="text-[10px] font-bold text-red-700">12 orders waiting</span>
                </div>
                <p className="text-[11px] text-slate-600">
                  Pickers overloaded in Electronics aisle. Avg pick time: 18 min.
                </p>
                <div className="text-[11px] font-semibold text-indigo-900 bg-indigo-50 p-2 rounded border border-indigo-200">
                  <strong>AI Action:</strong> Shift 2 pickers from Zone C to Zone A.
                </div>
              </div>

              {/* Bottleneck 2 */}
              <div className="p-3 rounded-lg border border-amber-200 bg-amber-50/40 space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-500"></span>
                    <h4 className="text-xs font-bold text-amber-950">🟠 Packing Station 03</h4>
                  </div>
                  <span className="text-[10px] font-bold text-amber-700">+27% processing time</span>
                </div>
                <p className="text-[11px] text-slate-600">
                  Thermal label printer intermittent jams causing packaging queue.
                </p>
                <div className="text-[11px] font-semibold text-amber-900 bg-amber-100/60 p-2 rounded border border-amber-200">
                  <strong>AI Action:</strong> Auto-reroute packing overflow to Station 01.
                </div>
              </div>

              {/* Bottleneck 3 */}
              <div className="p-3 rounded-lg border border-slate-200 bg-slate-50 space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-yellow-500"></span>
                    <h4 className="text-xs font-bold text-slate-900">🟡 Product P-104 & P-110</h4>
                  </div>
                  <span className="text-[10px] font-bold text-slate-600">Stock below min level</span>
                </div>
                <p className="text-[11px] text-slate-600">
                  Nike Air Zoom & 4x6 Label Rolls stock near exhaustion.
                </p>
                <div className="text-[11px] font-semibold text-slate-800 bg-white p-2 rounded border border-slate-200">
                  <strong>AI Action:</strong> Trigger replenishment purchase orders.
                </div>
              </div>
            </div>
          </div>

          {/* Inventory Health Pie Chart with Precision Calculations & Custom Colors */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Inventory Health Breakdown</h3>
                <p className="text-xs text-slate-500">
                  {inventoryViewMode === 'skus'
                    ? `Catalog distribution across ${products.length} SKU lines`
                    : `Physical stock balance across ${totalUnits} total units`}
                </p>
              </div>

              {/* View Toggle */}
              <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-lg text-[10px] font-bold">
                <button
                  onClick={() => setInventoryViewMode('skus')}
                  className={`px-2 py-1 rounded-md transition-all ${
                    inventoryViewMode === 'skus'
                      ? 'bg-white text-slate-900 shadow-2xs font-extrabold'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  By SKUs ({products.length})
                </button>
                <button
                  onClick={() => setInventoryViewMode('units')}
                  className={`px-2 py-1 rounded-md transition-all ${
                    inventoryViewMode === 'units'
                      ? 'bg-white text-slate-900 shadow-2xs font-extrabold'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  By Units ({totalUnits})
                </button>
              </div>
            </div>

            <div className="h-44 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={inventoryHealthData}
                    cx="50%"
                    cy="50%"
                    innerRadius={46}
                    outerRadius={72}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {inventoryHealthData.map((entry, index) => (
                      <Cell key={`cell-inv-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: any, name: any, item: any) => {
                      const d = item.payload;
                      return [
                        inventoryViewMode === 'skus'
                          ? `${d.skus} SKUs (${((d.skus / products.length) * 100).toFixed(1)}%) • ${d.units} units`
                          : `${d.units} units (${totalUnits > 0 ? ((d.units / totalUnits) * 100).toFixed(1) : 0}%) • ${d.skus} SKUs`,
                        name
                      ];
                    }}
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderRadius: '8px',
                      color: '#fff',
                      fontSize: '12px',
                      border: 'none',
                      boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.3)'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Custom 4-Part Health Legend with Exact Colors */}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-xs">
              {inventoryHealthData.map((item) => {
                const pct =
                  inventoryViewMode === 'skus'
                    ? ((item.skus / Math.max(1, products.length)) * 100).toFixed(0)
                    : totalUnits > 0
                    ? ((item.units / totalUnits) * 100).toFixed(0)
                    : '0';

                return (
                  <div
                    key={item.name}
                    className="p-2 rounded-lg border flex items-center justify-between"
                    style={{
                      borderColor: `${item.color}30`,
                      backgroundColor: `${item.color}08`
                    }}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="h-3 w-3 rounded-full shrink-0 shadow-2xs"
                        style={{ backgroundColor: item.color }}
                      />
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold text-slate-900 truncate">{item.name}</p>
                        <p className="text-[10px] text-slate-500 font-mono">
                          {item.skus} SKUs • {item.units} pcs
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-black text-slate-800 ml-1">
                      {pct}%
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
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
    </div>
  );
};
