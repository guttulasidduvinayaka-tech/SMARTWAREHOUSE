import React, { useState } from 'react';
import {
  Sparkles,
  Play,
  RotateCcw,
  Flame,
  AlertTriangle,
  Boxes,
  Truck,
  TrendingUp,
  Cpu,
  Users,
  CheckCircle2,
  Terminal,
  Activity
} from 'lucide-react';
import { useWarehouse } from '../context/WarehouseContext';

export const SimulationPage: React.FC = () => {
  const {
    orders,
    products,
    createNewOrder,
    rebalancePickers,
    adjustProductStock,
    startPicking,
    completePicking,
    completePacking,
    passQualityCheck,
    dispatchOrder,
    resetToInitialData,
    showToast
  } = useWarehouse();

  const [simLogs, setSimLogs] = useState<string[]>([
    'Simulation Engine initialized.',
    'System operational: AI Decision Core running in autonomous mode.',
    'Listening for simulated telemetry & stress testing triggers.'
  ]);

  const addLog = (msg: string) => {
    setSimLogs((prev) => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev.slice(0, 40)]);
  };

  // Scenario 1: Inject Shortage Order (#1042 simulation)
  const handleTriggerShortageScenario = () => {
    createNewOrder({
      customerName: 'Apex Global Logistics (VIP Stress Test)',
      customerTier: 'Enterprise VIP',
      deliveryDeadline: new Date(Date.now() + 3 * 3600 * 1000).toISOString(),
      items: [
        {
          productId: 'P-104',
          productName: 'Nike Air Zoom Running Shoes - Black (Size 10)',
          sku: 'SHOE-NK-ZM-BLK-10',
          quantityRequested: 10,
          quantityAllocated: 0,
          quantityPicked: 0,
          unitPrice: 139.99,
          location: 'Zone B - Shelf B-12'
        }
      ],
      notes: 'Simulated shortage order to test AI substitution logic.'
    });
    addLog('CRITICAL SHORTAGE SCENARIO: Injected VIP Order for 10 units of P-104 (only 7 in stock).');
    addLog('AI Decision Engine evaluated: Recommended 7 partial + 3 substitution with P-105.');
    showToast('Injected VIP Shortage Order. Check AI Decision Center!', 'warning');
  };

  // Scenario 2: Zone A Workload Surge
  const handleTriggerZoneSurge = () => {
    for (let i = 1; i <= 4; i++) {
      createNewOrder({
        customerName: `Surge Wholesale Retailer ${i}`,
        customerTier: 'Standard B2B',
        deliveryDeadline: new Date(Date.now() + 8 * 3600 * 1000).toISOString(),
        items: [
          {
            productId: 'P-101',
            productName: 'Logitech MX Master 3S Wireless Mouse',
            sku: 'ELEC-LOG-MX3S-01',
            quantityRequested: 4,
            quantityAllocated: 0,
            quantityPicked: 0,
            unitPrice: 99.99,
            location: 'Zone A - Shelf A-01'
          }
        ],
        notes: 'Aisle congestion spike simulation.'
      });
    }
    addLog('ZONE A CONGESTION SPIKE: Injected 4 concurrent orders in Electronics Aisle A-01.');
    addLog('Bottleneck detection triggered: Recommended shifting 2 pickers from Zone C to Zone A.');
    showToast('Zone A order surge injected.', 'info');
  };

  // Scenario 3: Bulk Restocking Delivery
  const handleInboundRestock = () => {
    products.forEach((p) => {
      if (p.availableStock <= p.minStock) {
        adjustProductStock(p.id, 25);
      }
    });
    addLog('INBOUND RESTOCK SHIPMENT: Received and slotted 25 units for all low-stock SKUs.');
    showToast('Inbound PO delivery checked in to bins.', 'success');
  };

  // Scenario 4: Autonomous Step-Through (Advances orders 1 stage automatically)
  const handleStepAutonomousPipeline = () => {
    let actionsTaken = 0;

    // Step 1: Start picking for allocated orders
    const allocated = orders.find((o) => o.status === 'ALLOCATED');
    if (allocated) {
      startPicking(allocated.id);
      addLog(`AUTONOMOUS PIPELINE: Assigned Picker to ${allocated.orderNumber}.`);
      actionsTaken++;
    }

    // Step 2: Complete picking for picking orders
    const picking = orders.find((o) => o.status === 'PICKING');
    if (picking) {
      completePicking(picking.id);
      addLog(`AUTONOMOUS PIPELINE: Pick wave finished for ${picking.orderNumber}. Routed to Packing bench.`);
      actionsTaken++;
    }

    // Step 3: Complete packing
    const packing = orders.find((o) => o.status === 'PACKING');
    if (packing) {
      completePacking(packing.id, 'Medium Box', 3.4);
      addLog(`AUTONOMOUS PIPELINE: Boxed and weighed ${packing.orderNumber}. Staged for Quality Inspection.`);
      actionsTaken++;
    }

    // Step 4: Pass quality check
    const qc = orders.find((o) => o.status === 'QUALITY_CHECK');
    if (qc) {
      passQualityCheck(qc.id);
      addLog(`AUTONOMOUS PIPELINE: Quality 4-point check PASSED for ${qc.orderNumber}.`);
      actionsTaken++;
    }

    // Step 5: Dispatch
    const ready = orders.find((o) => o.status === 'READY_FOR_DISPATCH');
    if (ready) {
      dispatchOrder(ready.id, 'FedEx Express Freight');
      addLog(`AUTONOMOUS PIPELINE: Dispatched ${ready.orderNumber} via FedEx Express Freight.`);
      actionsTaken++;
    }

    if (actionsTaken === 0) {
      addLog('AUTONOMOUS PIPELINE: No active orders ready for immediate advancement. Create new orders or allocate pending.');
      showToast('No orders ready to step. Inject an order first!', 'info');
    } else {
      showToast(`Autonomous pipeline executed ${actionsTaken} operational steps!`, 'success');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Warehouse Operations Interactive Simulator
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Simulate high-concurrency order surges, stock shortages, bottleneck shifts, and autonomous workflow executions.
          </p>
        </div>

        <button
          onClick={handleStepAutonomousPipeline}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition-all self-start sm:self-auto"
        >
          <Play className="h-4 w-4 fill-white" />
          <span>Step Autonomous Pipeline (Auto-Advance)</span>
        </button>
      </div>

      {/* Scenarios Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Scenario 1 */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-amber-600 mb-1">
              <AlertTriangle className="h-5 w-5" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                Scenario 1: VIP Stock Shortage
              </h3>
            </div>
            <p className="text-xs text-slate-600">
              Injects Order #1042 for 10 units of Nike Air Zoom when only 7 units are available. Tests AI shortage mitigation & substitute suggestions.
            </p>
          </div>
          <button
            onClick={handleTriggerShortageScenario}
            className="w-full py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition-colors"
          >
            Trigger Shortage Injection
          </button>
        </div>

        {/* Scenario 2 */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-blue-600 mb-1">
              <Users className="h-5 w-5" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                Scenario 2: Zone A Workload Surge
              </h3>
            </div>
            <p className="text-xs text-slate-600">
              Injects 4 concurrent rush orders into Zone A (Electronics), generating an aisle bottleneck and triggering picker rebalancing logic.
            </p>
          </div>
          <button
            onClick={handleTriggerZoneSurge}
            className="w-full py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors"
          >
            Trigger Zone A Surge
          </button>
        </div>

        {/* Scenario 3 */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-emerald-600 mb-1">
              <Boxes className="h-5 w-5" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                Scenario 3: Inbound Replenishment
              </h3>
            </div>
            <p className="text-xs text-slate-600">
              Simulates arrival of supplier shipment, restocking +25 units for all low-stock SKUs and resolving pending backorders.
            </p>
          </div>
          <button
            onClick={handleInboundRestock}
            className="w-full py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors"
          >
            Receive Inbound Stock (+25)
          </button>
        </div>
      </div>

      {/* Simulator Terminal Console */}
      <div className="bg-slate-950 rounded-2xl border border-slate-800 shadow-xl overflow-hidden">
        <div className="px-5 py-3 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-300 text-xs font-mono">
            <Terminal className="h-4 w-4 text-emerald-400" />
            <span>Autonomous Warehouse Decision Stream Logs</span>
          </div>
          <button
            onClick={() => setSimLogs(['Console logs cleared.'])}
            className="text-[11px] text-slate-400 hover:text-slate-200 transition-colors"
          >
            Clear Console
          </button>
        </div>

        <div className="p-5 font-mono text-xs text-emerald-400/90 space-y-1.5 max-h-72 overflow-y-auto">
          {simLogs.map((log, idx) => (
            <div key={idx} className="leading-relaxed">
              {log}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
