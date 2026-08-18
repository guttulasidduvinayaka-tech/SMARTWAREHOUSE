import React from 'react';
import {
  BarChart3,
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Boxes,
  Truck,
  Activity,
  ArrowUpRight,
  ShieldCheck
} from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { useWarehouse } from '../context/WarehouseContext';
import { OrderLifecycleTradeGraph } from '../components/decision/OrderLifecycleTradeGraph';

export const AnalyticsPage: React.FC = () => {
  const { metrics, products, orders } = useWarehouse();

  // Hourly Throughput Data
  const throughputData = [
    { hour: '07:00', ordersCompleted: 14, target: 12 },
    { hour: '08:00', ordersCompleted: 28, target: 20 },
    { hour: '09:00', ordersCompleted: 42, target: 30 },
    { hour: '10:00', ordersCompleted: 58, target: 40 },
    { hour: '11:00', ordersCompleted: 52, target: 40 },
    { hour: '12:00', ordersCompleted: 36, target: 30 },
    { hour: '13:00', ordersCompleted: 48, target: 40 },
    { hour: '14:00', ordersCompleted: 64, target: 50 },
  ];

  // Zone Pick Speed Data
  const zoneData = [
    { zone: 'Zone A (Electronics)', avgMins: 14.2, orders: 48 },
    { zone: 'Zone B (Footwear & Apparel)', avgMins: 11.5, orders: 36 },
    { zone: 'Zone C (Pallet Bulk)', avgMins: 9.8, orders: 22 },
    { zone: 'Zone D (Cold Storage)', avgMins: 8.4, orders: 15 },
  ];

  // Exception Categorization Data
  const exceptionData = [
    { name: 'Stock Shortage', count: 5, color: '#ef4444' },
    { name: 'Damaged Item', count: 3, color: '#f59e0b' },
    { name: 'Missing Item', count: 2, color: '#3b82f6' },
    { name: 'Barcode Misread', count: 2, color: '#8b5cf6' },
    { name: 'Picking Delay', count: 1, color: '#10b981' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Operational Analytics & Performance Intelligence
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Fulfillment velocity, pick-and-pack benchmark tracking, and historical exception telemetry.
        </p>
      </div>

      {/* Top 6 KPI Performance Scorecard */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
          <p className="text-[10px] font-bold uppercase text-slate-400">Fulfillment Rate</p>
          <p className="text-xl font-bold text-emerald-700 mt-1">{metrics.fulfillmentRate}%</p>
          <div className="flex items-center text-[10px] text-emerald-600 font-semibold mt-1">
            <ArrowUpRight className="h-3 w-3" />
            <span>+2.4% vs last week</span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
          <p className="text-[10px] font-bold uppercase text-slate-400">On-Time Dispatch</p>
          <p className="text-xl font-bold text-blue-700 mt-1">{metrics.onTimeDispatchRate}%</p>
          <div className="flex items-center text-[10px] text-blue-600 font-semibold mt-1">
            <ArrowUpRight className="h-3 w-3" />
            <span>SLA Met</span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
          <p className="text-[10px] font-bold uppercase text-slate-400">Avg Pick Duration</p>
          <p className="text-xl font-bold text-slate-900 mt-1">{metrics.avgPickingMinutes} min</p>
          <span className="text-[10px] text-slate-400">Benchmark: 12m</span>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
          <p className="text-[10px] font-bold uppercase text-slate-400">Avg Pack Duration</p>
          <p className="text-xl font-bold text-slate-900 mt-1">{metrics.avgPackingMinutes} min</p>
          <span className="text-[10px] text-slate-400">Benchmark: 10m</span>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
          <p className="text-[10px] font-bold uppercase text-slate-400">Inventory Accuracy</p>
          <p className="text-xl font-bold text-emerald-700 mt-1">99.4%</p>
          <span className="text-[10px] text-emerald-600 font-semibold">Live Audit</span>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
          <p className="text-[10px] font-bold uppercase text-slate-400">Exception Rate</p>
          <p className="text-xl font-bold text-amber-700 mt-1">1.8%</p>
          <span className="text-[10px] text-slate-400">Within 2.5% limit</span>
        </div>
      </div>

      {/* Flagship Order Lifecycle Trade Velocity Graph */}
      <OrderLifecycleTradeGraph />

      {/* Recharts Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Hourly Throughput Chart */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Hourly Throughput vs Target</h3>
              <p className="text-xs text-slate-500">Orders completed per hour across all shifts</p>
            </div>
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md">
              +14% Above Target
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={throughputData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="hour" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderRadius: '8px',
                    color: '#fff',
                    fontSize: '12px',
                    border: 'none'
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="ordersCompleted"
                  stroke="#2563eb"
                  strokeWidth={3}
                  dot={{ fill: '#2563eb', r: 4 }}
                  name="Orders Completed"
                />
                <Line
                  type="monotone"
                  dataKey="target"
                  stroke="#94a3b8"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  dot={false}
                  name="Planned Target"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Zone Picking Speeds Bar Chart */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Zone Picking Speed (Mins/Order)</h3>
              <p className="text-xs text-slate-500">Average time to complete picking wave per warehouse zone</p>
            </div>
            <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-md">
              Aisle Telemetry
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={zoneData} layout="vertical" margin={{ top: 5, right: 20, left: 40, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis dataKey="zone" type="category" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderRadius: '8px',
                    color: '#fff',
                    fontSize: '12px',
                    border: 'none'
                  }}
                />
                <Bar dataKey="avgMins" fill="#3b82f6" radius={[0, 6, 6, 0]} name="Avg Duration (Min)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
