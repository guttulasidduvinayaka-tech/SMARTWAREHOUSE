import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingCart,
  Boxes,
  Cpu,
  HandMetal,
  Package,
  CheckCircle2,
  Truck,
  AlertTriangle,
  Tags,
  ScanLine,
  BarChart3,
  PlayCircle,
  Settings,
  Warehouse,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';
import { useWarehouse } from '../../context/WarehouseContext';

interface SidebarProps {
  mobileOpen: boolean;
  setMobileOpen?: (open: boolean) => void;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, setMobileOpen, onCloseMobile }) => {
  const { metrics, exceptions, orders, products } = useWarehouse();
  const location = useLocation();

  const handleClose = () => {
    if (onCloseMobile) onCloseMobile();
    if (setMobileOpen) setMobileOpen(false);
  };

  const navItems = [
    {
      name: 'Dashboard',
      path: '/dashboard',
      icon: LayoutDashboard,
      badge: null
    },
    {
      name: 'Orders',
      path: '/orders',
      icon: ShoppingCart,
      badge: metrics.pendingOrders > 0 ? metrics.pendingOrders : null,
      badgeColor: 'bg-blue-100 text-blue-800'
    },
    {
      name: 'Inventory',
      path: '/inventory',
      icon: Boxes,
      badge: metrics.lowStockCount > 0 ? `${metrics.lowStockCount} low` : null,
      badgeColor: 'bg-amber-100 text-amber-800'
    },
    {
      name: 'Smart Allocation',
      path: '/allocation',
      icon: Cpu,
      badge: 'AI Engine',
      badgeColor: 'bg-indigo-100 text-indigo-700 font-semibold'
    },
    {
      name: 'Picking',
      path: '/picking',
      icon: HandMetal,
      badge: metrics.ordersPicking > 0 ? metrics.ordersPicking : null,
      badgeColor: 'bg-amber-100 text-amber-800'
    },
    {
      name: 'Packing',
      path: '/packing',
      icon: Package,
      badge: metrics.ordersPacking > 0 ? metrics.ordersPacking : null,
      badgeColor: 'bg-sky-100 text-sky-800'
    },
    {
      name: 'Quality Check',
      path: '/quality',
      icon: CheckCircle2,
      badge: orders.filter((o) => o.status === 'QUALITY_CHECK').length || null,
      badgeColor: 'bg-purple-100 text-purple-800'
    },
    {
      name: 'Dispatch',
      path: '/dispatch',
      icon: Truck,
      badge: metrics.readyToDispatch > 0 ? `${metrics.readyToDispatch} ready` : null,
      badgeColor: 'bg-emerald-100 text-emerald-800'
    },
    {
      name: 'Exceptions',
      path: '/exceptions',
      icon: AlertTriangle,
      badge: metrics.criticalExceptionsCount > 0 ? `${metrics.criticalExceptionsCount}` : null,
      badgeColor: 'bg-red-100 text-red-700 font-bold animate-pulse'
    },
    {
      name: 'Products & Bins',
      path: '/products',
      icon: Tags,
      badge: null
    },
    {
      name: 'Barcode Scanner',
      path: '/scanner',
      icon: ScanLine,
      badge: 'Live Lens',
      badgeColor: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
    },
    {
      name: 'Analytics',
      path: '/analytics',
      icon: BarChart3,
      badge: null
    },
    {
      name: 'Simulation Sandbox',
      path: '/simulation',
      icon: PlayCircle,
      badge: 'Interactive',
      badgeColor: 'bg-violet-100 text-violet-700'
    },
    {
      name: 'Settings',
      path: '/settings',
      icon: Settings,
      badge: null
    }
  ];

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          id="sidebar-backdrop"
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-40 lg:hidden"
          onClick={handleClose}
        />
      )}

      <aside
        id="main-sidebar"
        className={`fixed top-0 left-0 bottom-0 z-50 w-64 bg-slate-900 text-slate-200 flex flex-col transition-transform duration-200 ease-in-out lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        } border-r border-slate-800 shadow-xl lg:shadow-none`}
      >
        {/* Brand Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow-md shadow-blue-500/20 text-white">
              <Warehouse className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-base text-white tracking-tight">SmartWarehouse</span>
                <span className="text-[10px] uppercase font-extrabold px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-400 border border-blue-500/30">AI</span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium">Predict • Allocate • Fulfill</p>
            </div>
          </div>

          {/* Close button on mobile */}
          <button
            onClick={handleClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 lg:hidden"
            aria-label="Close navigation menu"
          >
            <ChevronRight className="h-5 w-5 rotate-180" />
          </button>
        </div>

        {/* Operational Status Pill */}
        <div className="px-3 pt-3">
          <div className="p-2.5 rounded-lg bg-slate-800/80 border border-slate-700/60 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <div>
                <p className="text-[11px] font-semibold text-slate-200">Autonomous WMS</p>
                <p className="text-[10px] text-slate-400">98.4% Fulfillment Rate</p>
              </div>
            </div>
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
          </div>
        </div>

        {/* Navigation links */}
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path || (item.path === '/dashboard' && location.pathname === '/');
            return (
              <NavLink
                key={item.path}
                id={`nav-link-${item.name.toLowerCase().replace(/\s+/g, '-')}`}
                to={item.path}
                onClick={handleClose}
                className={`group flex items-center justify-between px-3 py-2 text-sm font-medium rounded-lg transition-all duration-150 ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/30 font-semibold'
                    : 'text-slate-300 hover:bg-slate-800/90 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`h-4 w-4 transition-colors ${
                      isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'
                    }`}
                  />
                  <span>{item.name}</span>
                </div>
                {item.badge && (
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full ${
                      isActive ? 'bg-white/20 text-white' : item.badgeColor
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-3 border-t border-slate-800 bg-slate-900/60">
          <div className="flex items-center gap-2.5 p-2 rounded-lg bg-slate-800/50">
            <div className="h-8 w-8 rounded-full bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 font-bold text-xs">
              WH
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-slate-200 truncate">WH-East-01 Hub</p>
              <p className="text-[10px] text-slate-400 truncate">Autonomous Shift #2</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
