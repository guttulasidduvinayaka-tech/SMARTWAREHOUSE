import React from 'react';
import { OrderStatus } from '../../types';
import {
  FileText,
  ShieldAlert,
  Boxes,
  Cpu,
  HandMetal,
  Package,
  CheckCircle2,
  Truck,
  Check
} from 'lucide-react';

interface OrderTimelineProps {
  status: OrderStatus;
  isException?: boolean;
}

export const OrderTimeline: React.FC<OrderTimelineProps> = ({ status, isException }) => {
  const steps = [
    { key: 'CREATED', label: 'Order Created', icon: FileText },
    { key: 'PRIORITIZED', label: 'Priority Assigned', icon: ShieldAlert },
    { key: 'ALLOCATED', label: 'Smart Allocated', icon: Cpu },
    { key: 'PICKING', label: 'Picking Wave', icon: HandMetal },
    { key: 'PACKING', label: 'Packing & Weighing', icon: Package },
    { key: 'QUALITY_CHECK', label: 'Quality Verified', icon: CheckCircle2 },
    { key: 'DISPATCHED', label: 'Carrier Dispatched', icon: Truck },
  ];

  const getStepIndex = (st: OrderStatus): number => {
    switch (st) {
      case 'CREATED':
        return 0;
      case 'PRIORITIZED':
        return 1;
      case 'ALLOCATED':
      case 'PARTIALLY_ALLOCATED':
      case 'BACKORDERED':
        return 2;
      case 'PICKING':
        return 3;
      case 'PACKING':
        return 4;
      case 'QUALITY_CHECK':
        return 5;
      case 'READY_FOR_DISPATCH':
        return 5.5;
      case 'DISPATCHED':
      case 'IN_TRANSIT':
      case 'DELIVERED':
        return 6;
      case 'EXCEPTION':
        return 2; // Exception can occur at various points, show up to current
      default:
        return 0;
    }
  };

  const currentIndex = getStepIndex(status);

  return (
    <div className="w-full py-3 overflow-x-auto">
      <div className="flex items-center justify-between min-w-[620px] relative">
        {/* Connecting line */}
        <div className="absolute top-4 left-6 right-6 h-0.5 bg-slate-200 -z-0">
          <div
            className="h-full bg-blue-600 transition-all duration-500"
            style={{
              width: `${Math.min(100, (currentIndex / (steps.length - 1)) * 100)}%`
            }}
          />
        </div>

        {steps.map((step, idx) => {
          const Icon = step.icon;
          const isCompleted = idx <= currentIndex;
          const isCurrent = idx === Math.floor(currentIndex);

          return (
            <div key={step.key} className="flex flex-col items-center relative z-10 group">
              <div
                className={`h-8 w-8 rounded-full flex items-center justify-center transition-all ${
                  isCurrent
                    ? 'bg-blue-600 text-white ring-4 ring-blue-100 shadow-md shadow-blue-500/20'
                    : isCompleted
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-slate-100 border border-slate-300 text-slate-400'
                }`}
              >
                {isCompleted && !isCurrent ? (
                  <Check className="h-4 w-4 stroke-[3]" />
                ) : (
                  <Icon className="h-4 w-4" />
                )}
              </div>
              <span
                className={`text-[11px] mt-1.5 font-medium whitespace-nowrap text-center ${
                  isCurrent
                    ? 'font-bold text-blue-700'
                    : isCompleted
                    ? 'text-slate-700'
                    : 'text-slate-400'
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
