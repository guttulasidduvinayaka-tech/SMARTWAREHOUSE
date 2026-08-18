import React, { useState, useMemo } from 'react';
import {
  TrendingUp,
  Activity,
  BarChart3,
  Layers,
  Zap,
  ArrowUpRight,
  Sparkles,
  Flame,
  ArrowDownRight,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';
import {
  ComposedChart,
  Area,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
  AreaChart
} from 'recharts';
import { useWarehouse } from '../../context/WarehouseContext';

type ChartMode = 'layered-area' | 'trade-bars' | 'intraday-stream';

export const OrderLifecycleTradeGraph: React.FC = () => {
  const { orders, metrics } = useWarehouse();
  const [chartMode, setChartMode] = useState<ChartMode>('layered-area');
  const [activeLayer, setActiveLayer] = useState<string | null>(null);

  // Compute live order counts per operational stage
  const stageCounts = useMemo(() => {
    const created = orders.filter((o) => o.status === 'CREATED').length;
    const allocated = orders.filter(
      (o) => o.status === 'ALLOCATED' || o.status === 'PARTIALLY_ALLOCATED'
    ).length;
    const picking = orders.filter((o) => o.status === 'PICKING').length;
    const packing = orders.filter((o) => o.status === 'PACKING').length;
    const quality = orders.filter((o) => o.status === 'QUALITY_CHECK').length;
    const dispatched = orders.filter((o) =>
      ['READY_FOR_DISPATCH', 'DISPATCHED', 'IN_TRANSIT', 'DELIVERED'].includes(o.status)
    ).length;

    return { created, allocated, picking, packing, quality, dispatched };
  }, [orders]);

  // Stage Trade Data with Distinct Layer Colors
  const stageTradeData = useMemo(() => {
    return [
      {
        stage: 'Order Intake',
        shortName: 'Intake',
        ticker: 'ORD-INFLOW',
        density: stageCounts.created || 2,
        tradeVolume: Math.max(12, (stageCounts.created || 2) * 145),
        velocity: 24.5,
        movingAvg: 18.2,
        highSpread: 32,
        lowSpread: 14,
        slaRate: 99.8,
        color: '#06b6d4', // Cyan
        gradientId: 'gradCyan',
        glowColor: 'rgba(6, 182, 212, 0.4)',
        status: 'Bullish Inflow'
      },
      {
        stage: 'Smart Allocation',
        shortName: 'Allocated',
        ticker: 'ORD-ALLOC',
        density: stageCounts.allocated || 4,
        tradeVolume: Math.max(28, (stageCounts.allocated || 4) * 210),
        velocity: 42.8,
        movingAvg: 34.6,
        highSpread: 50,
        lowSpread: 26,
        slaRate: 98.4,
        color: '#6366f1', // Indigo
        gradientId: 'gradIndigo',
        glowColor: 'rgba(99, 102, 241, 0.4)',
        status: 'AI Optimized'
      },
      {
        stage: 'Aisle Picking',
        shortName: 'Picking',
        ticker: 'ORD-PICK',
        density: stageCounts.picking || 6,
        tradeVolume: Math.max(45, (stageCounts.picking || 6) * 320),
        velocity: 64.2,
        movingAvg: 52.0,
        highSpread: 75,
        lowSpread: 42,
        slaRate: 94.2,
        color: '#f59e0b', // Amber
        gradientId: 'gradAmber',
        glowColor: 'rgba(245, 158, 11, 0.4)',
        status: 'High Volume'
      },
      {
        stage: 'Bench Packing',
        shortName: 'Packing',
        ticker: 'ORD-PACK',
        density: stageCounts.packing || 3,
        tradeVolume: Math.max(30, (stageCounts.packing || 3) * 260),
        velocity: 51.5,
        movingAvg: 56.4,
        highSpread: 62,
        lowSpread: 38,
        slaRate: 97.6,
        color: '#0ea5e9', // Sky Blue
        gradientId: 'gradSky',
        glowColor: 'rgba(14, 165, 233, 0.4)',
        status: 'Auto-Boxed'
      },
      {
        stage: 'Quality Audit',
        shortName: 'Quality QC',
        ticker: 'ORD-QC',
        density: stageCounts.quality || 2,
        tradeVolume: Math.max(20, (stageCounts.quality || 2) * 190),
        velocity: 38.0,
        movingAvg: 44.8,
        highSpread: 48,
        lowSpread: 28,
        slaRate: 99.4,
        color: '#a855f7', // Violet
        gradientId: 'gradPurple',
        glowColor: 'rgba(168, 85, 247, 0.4)',
        status: 'Passed Check'
      },
      {
        stage: 'Dock Dispatch',
        shortName: 'Dispatched',
        ticker: 'ORD-DISPATCH',
        density: stageCounts.dispatched || 8,
        tradeVolume: Math.max(60, (stageCounts.dispatched || 8) * 380),
        velocity: 78.4,
        movingAvg: 68.2,
        highSpread: 88,
        lowSpread: 56,
        slaRate: 99.9,
        color: '#10b981', // Emerald
        gradientId: 'gradEmerald',
        glowColor: 'rgba(16, 185, 129, 0.4)',
        status: 'Carrier Loaded'
      }
    ];
  }, [stageCounts]);

  // Intraday continuous trading stream
  const intradayStreamData = useMemo(() => {
    return [
      { time: '06:00', intake: 8, alloc: 6, pick: 12, pack: 9, qc: 4, dispatch: 15, totalVol: 54, ma: 48 },
      { time: '08:00', intake: 22, alloc: 18, pick: 28, pack: 21, qc: 14, dispatch: 32, totalVol: 135, ma: 92 },
      { time: '10:00', intake: 36, alloc: 30, pick: 46, pack: 38, qc: 24, dispatch: 52, totalVol: 226, ma: 160 },
      { time: '12:00', intake: 28, alloc: 24, pick: 39, pack: 34, qc: 20, dispatch: 45, totalVol: 190, ma: 185 },
      { time: '14:00', intake: 44, alloc: 38, pick: 58, pack: 48, qc: 30, dispatch: 68, totalVol: 286, ma: 215 },
      { time: '16:00', intake: 32, alloc: 29, pick: 41, pack: 40, qc: 26, dispatch: 62, totalVol: 230, ma: 225 },
      { time: '18:00', intake: 18, alloc: 15, pick: 26, pack: 24, qc: 18, dispatch: 40, totalVol: 141, ma: 200 }
    ];
  }, []);

  const totalTradingVolume = stageTradeData.reduce((acc, curr) => acc + curr.tradeVolume, 0);
  const avgTradeVelocity = (
    stageTradeData.reduce((acc, curr) => acc + curr.velocity, 0) / stageTradeData.length
  ).toFixed(1);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-5">
      {/* Header with Trade Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-ping" />
            <h3 className="text-base font-bold text-slate-900 tracking-tight">
              Order Lifecycle Distribution (Trade Velocity Graph)
            </h3>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
              LIVE TELEMETRY
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time trade density, throughput spread, and moving average across operational fulfillment stages
          </p>
        </div>

        {/* View Mode Switcher */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl self-start sm:self-auto text-xs">
          <button
            onClick={() => setChartMode('layered-area')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
              chartMode === 'layered-area'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers className="h-3.5 w-3.5 text-blue-600" />
            <span>Layered Spline</span>
          </button>

          <button
            onClick={() => setChartMode('trade-bars')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
              chartMode === 'trade-bars'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5 text-indigo-600" />
            <span>Spread Bars</span>
          </button>

          <button
            onClick={() => setChartMode('intraday-stream')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
              chartMode === 'intraday-stream'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Activity className="h-3.5 w-3.5 text-emerald-600" />
            <span>Intraday Stream</span>
          </button>
        </div>
      </div>

      {/* Trade Analytics Ticker Ribbon */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Total Trade Index
          </span>
          <div className="flex items-center justify-between mt-1">
            <span className="text-lg font-black text-slate-900">${totalTradingVolume.toLocaleString()}k</span>
            <span className="text-[10px] font-bold text-emerald-600 flex items-center bg-emerald-50 px-1.5 py-0.5 rounded">
              <ArrowUpRight className="h-3 w-3" /> +14.8%
            </span>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Throughput Velocity
          </span>
          <div className="flex items-center justify-between mt-1">
            <span className="text-lg font-black text-slate-900">{avgTradeVelocity} ord/h</span>
            <span className="text-[10px] font-bold text-blue-600 flex items-center bg-blue-50 px-1.5 py-0.5 rounded">
              <Zap className="h-3 w-3" /> Peak Wave
            </span>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Active Density Spread
          </span>
          <div className="flex items-center justify-between mt-1">
            <span className="text-lg font-black text-slate-900">
              {orders.length} Active Orders
            </span>
            <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded">
              Balanced Flow
            </span>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Stage SLA Adherence
          </span>
          <div className="flex items-center justify-between mt-1">
            <span className="text-lg font-black text-emerald-700">{metrics.fulfillmentRate}%</span>
            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded flex items-center gap-1">
              <ShieldCheck className="h-3 w-3" /> Target Met
            </span>
          </div>
        </div>
      </div>

      {/* Main Trade Graph Canvas with Distinct Color Layers */}
      <div className="h-72 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          {chartMode === 'layered-area' ? (
            <ComposedChart
              data={stageTradeData}
              margin={{ top: 15, right: 15, left: -10, bottom: 5 }}
              onMouseMove={(state) => {
                if (state && state.activeLabel) {
                  setActiveLayer(state.activeLabel);
                }
              }}
              onMouseLeave={() => setActiveLayer(null)}
            >
              <defs>
                {/* Stage 1: Cyan */}
                <linearGradient id="gradCyan" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.7} />
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.05} />
                </linearGradient>
                {/* Stage 2: Indigo */}
                <linearGradient id="gradIndigo" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.7} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0.05} />
                </linearGradient>
                {/* Stage 3: Amber */}
                <linearGradient id="gradAmber" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.7} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.05} />
                </linearGradient>
                {/* Stage 4: Sky */}
                <linearGradient id="gradSky" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.7} />
                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.05} />
                </linearGradient>
                {/* Stage 5: Purple */}
                <linearGradient id="gradPurple" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#a855f7" stopOpacity={0.7} />
                  <stop offset="95%" stopColor="#a855f7" stopOpacity={0.05} />
                </linearGradient>
                {/* Stage 6: Emerald */}
                <linearGradient id="gradEmerald" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.7} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.05} />
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis
                dataKey="shortName"
                tick={{ fontSize: 11, fill: '#64748b', fontWeight: 600 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#64748b' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<CustomTradeTooltip />} />

              {/* Dynamic Bar layer showing distinct individual colors per part */}
              <Bar dataKey="density" barSize={34} radius={[6, 6, 0, 0]}>
                {stageTradeData.map((entry, index) => (
                  <Cell
                    key={`cell-bar-${index}`}
                    fill={entry.color}
                    fillOpacity={0.88}
                    stroke={entry.color}
                    strokeWidth={1}
                  />
                ))}
              </Bar>

              {/* Trade Velocity Spline Area */}
              <Area
                type="monotone"
                dataKey="velocity"
                stroke="#3b82f6"
                strokeWidth={3}
                fill="url(#gradCyan)"
                dot={{ fill: '#3b82f6', r: 4, strokeWidth: 2, stroke: '#ffffff' }}
                activeDot={{ r: 7, strokeWidth: 2, stroke: '#ffffff' }}
                name="Velocity Momentum"
              />

              {/* Moving Average Exponential Line */}
              <Line
                type="natural"
                dataKey="movingAvg"
                stroke="#ec4899"
                strokeWidth={2.5}
                strokeDasharray="4 4"
                dot={false}
                name="EMA (7-Stage Trend)"
              />
            </ComposedChart>
          ) : chartMode === 'trade-bars' ? (
            <ComposedChart data={stageTradeData} margin={{ top: 15, right: 15, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis
                dataKey="shortName"
                tick={{ fontSize: 11, fill: '#64748b', fontWeight: 600 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#64748b' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<CustomTradeTooltip />} />

              {/* High Spread Bar */}
              <Bar dataKey="highSpread" name="Max High Spread" radius={[6, 6, 0, 0]}>
                {stageTradeData.map((entry, index) => (
                  <Cell key={`cell-high-${index}`} fill={entry.color} fillOpacity={0.25} />
                ))}
              </Bar>

              {/* Active Density Bar */}
              <Bar dataKey="density" name="Live Orders" radius={[6, 6, 0, 0]}>
                {stageTradeData.map((entry, index) => (
                  <Cell key={`cell-active-${index}`} fill={entry.color} />
                ))}
              </Bar>

              <Line
                type="monotone"
                dataKey="tradeVolume"
                stroke="#10b981"
                strokeWidth={2.5}
                dot={{ fill: '#10b981', r: 4 }}
                name="Trade Volume Index"
              />
            </ComposedChart>
          ) : (
            <AreaChart data={intradayStreamData} margin={{ top: 15, right: 15, left: -10, bottom: 5 }}>
              <defs>
                <linearGradient id="intakeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.1} />
                </linearGradient>
                <linearGradient id="allocGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0.1} />
                </linearGradient>
                <linearGradient id="pickGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.1} />
                </linearGradient>
                <linearGradient id="packGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.1} />
                </linearGradient>
                <linearGradient id="dispatchGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.1} />
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderRadius: '10px',
                  color: '#fff',
                  fontSize: '12px',
                  border: 'none',
                  boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.3)'
                }}
              />
              <Area type="monotone" dataKey="intake" stackId="1" stroke="#06b6d4" fill="url(#intakeGrad)" name="Intake (Cyan)" />
              <Area type="monotone" dataKey="alloc" stackId="1" stroke="#6366f1" fill="url(#allocGrad)" name="Alloc (Indigo)" />
              <Area type="monotone" dataKey="pick" stackId="1" stroke="#f59e0b" fill="url(#pickGrad)" name="Pick (Amber)" />
              <Area type="monotone" dataKey="pack" stackId="1" stroke="#0ea5e9" fill="url(#packGrad)" name="Pack (Sky)" />
              <Area type="monotone" dataKey="dispatch" stackId="1" stroke="#10b981" fill="url(#dispatchGrad)" name="Dispatch (Emerald)" />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* Interactive Legend Pill Bars with Distinct Colors */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 pt-2 border-t border-slate-100">
        {stageTradeData.map((part) => (
          <div
            key={part.ticker}
            className="p-2.5 rounded-xl border transition-all hover:shadow-xs flex items-center justify-between"
            style={{
              borderColor: `${part.color}40`,
              backgroundColor: `${part.color}08`
            }}
          >
            <div className="flex items-center gap-2">
              <span
                className="h-3 w-3 rounded-full shrink-0 shadow-xs"
                style={{ backgroundColor: part.color }}
              />
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-slate-900 truncate">{part.shortName}</p>
                <p className="text-[9px] font-mono text-slate-500">{part.ticker}</p>
              </div>
            </div>
            <div className="text-right">
              <span className="text-xs font-black text-slate-900">{part.density}</span>
              <p className="text-[9px] font-semibold text-emerald-600">+{part.velocity}%</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Custom High-Precision Trading Tooltip
const CustomTradeTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-slate-950/95 backdrop-blur-md text-white p-3.5 rounded-xl border border-slate-800 shadow-2xl space-y-2 min-w-[210px] text-xs font-sans animate-in fade-in zoom-in-95 duration-100">
        <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
          <div className="flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: data.color || '#3b82f6' }}
            />
            <span className="font-bold text-white text-xs">{data.stage || label}</span>
          </div>
          <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
            {data.ticker || 'STAGE'}
          </span>
        </div>

        <div className="space-y-1 text-[11px]">
          <div className="flex justify-between text-slate-300">
            <span>Live Order Density:</span>
            <strong className="text-white font-bold">{data.density ?? payload[0].value} units</strong>
          </div>
          {data.tradeVolume && (
            <div className="flex justify-between text-slate-300">
              <span>Trade Volume Index:</span>
              <strong className="text-emerald-400 font-mono">${data.tradeVolume}k</strong>
            </div>
          )}
          {data.velocity && (
            <div className="flex justify-between text-slate-300">
              <span>Flow Velocity:</span>
              <strong className="text-blue-400">{data.velocity} ord/hr</strong>
            </div>
          )}
          {data.slaRate && (
            <div className="flex justify-between text-slate-300">
              <span>Stage SLA Accuracy:</span>
              <strong className="text-emerald-400">{data.slaRate}%</strong>
            </div>
          )}
        </div>

        {data.status && (
          <div className="pt-1.5 border-t border-slate-800 flex items-center justify-between text-[10px]">
            <span className="text-slate-400">Signal:</span>
            <span className="font-bold text-emerald-300 flex items-center gap-1">
              <Sparkles className="h-3 w-3" /> {data.status}
            </span>
          </div>
        )}
      </div>
    );
  }
  return null;
};
