import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Bell,
  Building2,
  PlusCircle,
  Menu,
  X,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  Info,
  Clock,
  ChevronDown,
  ArrowRight,
  ScanLine
} from 'lucide-react';
import { useWarehouse } from '../../context/WarehouseContext';

interface HeaderProps {
  setMobileOpen?: (open: boolean) => void;
  onToggleMobileMenu?: () => void;
  onOpenCreateOrder?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  setMobileOpen,
  onToggleMobileMenu,
  onOpenCreateOrder
}) => {
  const {
    currentWarehouse,
    setCurrentWarehouse,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    orders,
    products,
    metrics
  } = useWarehouse();
  
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [warehouseOpen, setWarehouseOpen] = useState(false);

  const handleToggleMenu = () => {
    if (onToggleMobileMenu) {
      onToggleMobileMenu();
    } else if (setMobileOpen) {
      setMobileOpen(true);
    }
  };

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const warehouseRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const warehouses = [
    'WH-East-01 (Main Distribution Center)',
    'WH-West-02 (Regional Logistics Hub)',
    'WH-North-03 (Automated Fulfillment Center)'
  ];

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setSearchOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotifOpen(false);
      }
      if (warehouseRef.current && !warehouseRef.current.contains(event.target as Node)) {
        setWarehouseOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filtered search results
  const filteredOrders = searchQuery.trim()
    ? orders.filter(
        (o) =>
          o.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
          o.customerName.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  const filteredProducts = searchQuery.trim()
    ? products.filter(
        (p) =>
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.id.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200 h-16 px-4 lg:px-6 flex items-center justify-between gap-4">
      {/* Left section */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          id="mobile-menu-btn"
          onClick={handleToggleMenu}
          className="p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Warehouse Selector */}
        <div className="relative" ref={warehouseRef}>
          <button
            id="warehouse-selector-btn"
            onClick={() => setWarehouseOpen(!warehouseOpen)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-800 transition-colors"
          >
            <Building2 className="h-4 w-4 text-blue-600" />
            <span className="hidden sm:inline truncate max-w-[200px]">{currentWarehouse}</span>
            <span className="sm:hidden">WH-East-01</span>
            <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
          </button>

          {warehouseOpen && (
            <div className="absolute left-0 mt-1 w-72 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
              <div className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100">
                Select Active Facility
              </div>
              {warehouses.map((wh) => (
                <button
                  key={wh}
                  onClick={() => {
                    setCurrentWarehouse(wh);
                    setWarehouseOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-blue-50/70 transition-colors ${
                    currentWarehouse === wh ? 'font-bold text-blue-700 bg-blue-50/50' : 'text-slate-700'
                  }`}
                >
                  <span className="truncate">{wh}</span>
                  {currentWarehouse === wh && <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Operational Status badge on larger screens */}
        <div className="hidden xl:flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-800 text-xs font-medium">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>Throughput: Optimal ({metrics.fulfillmentRate}%)</span>
        </div>
      </div>

      {/* Global Search Center */}
      <div className="flex-1 max-w-md relative" ref={searchRef}>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            id="global-search-input"
            type="text"
            placeholder="Search orders, SKU, products, bin locations..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSearchOpen(true);
            }}
            onFocus={() => setSearchOpen(true)}
            className="w-full pl-9 pr-4 py-1.5 text-xs bg-slate-50 hover:bg-slate-100/80 focus:bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all placeholder:text-slate-400"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-full hover:bg-slate-200 text-slate-400"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Search Results Dropdown */}
        {searchOpen && searchQuery.trim().length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-1.5 bg-white rounded-xl shadow-2xl border border-slate-200 max-h-96 overflow-y-auto z-50 p-2 space-y-3">
            {filteredOrders.length === 0 && filteredProducts.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-500">
                No matching orders or products found for "{searchQuery}".
              </div>
            ) : (
              <>
                {filteredOrders.length > 0 && (
                  <div>
                    <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Orders ({filteredOrders.length})
                    </div>
                    {filteredOrders.slice(0, 4).map((order) => (
                      <div
                        key={order.id}
                        onClick={() => {
                          navigate('/orders');
                          setSearchOpen(false);
                          setSearchQuery('');
                        }}
                        className="p-2 rounded-lg hover:bg-slate-50 cursor-pointer flex items-center justify-between transition-colors"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-xs text-blue-600">{order.orderNumber}</span>
                            <span className="text-xs text-slate-800 font-medium">{order.customerName}</span>
                          </div>
                          <p className="text-[11px] text-slate-500">
                            {order.items.length} item(s) • Status: <span className="font-semibold">{order.status}</span>
                          </p>
                        </div>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold">
                          {order.priority}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {filteredProducts.length > 0 && (
                  <div>
                    <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Products & Inventory ({filteredProducts.length})
                    </div>
                    {filteredProducts.slice(0, 4).map((prod) => (
                      <div
                        key={prod.id}
                        onClick={() => {
                          navigate('/products');
                          setSearchOpen(false);
                          setSearchQuery('');
                        }}
                        className="p-2 rounded-lg hover:bg-slate-50 cursor-pointer flex items-center justify-between transition-colors"
                      >
                        <div>
                          <p className="font-semibold text-xs text-slate-800">{prod.name}</p>
                          <p className="text-[11px] text-slate-500">
                            SKU: {prod.sku} • Location: <span className="font-medium text-slate-700">{prod.location}</span>
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs font-bold text-slate-800">{prod.availableStock} in stock</p>
                          <p className="text-[10px] text-slate-500">${prod.price.toFixed(2)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-2.5">
        {/* Create Order Button */}
        <button
          id="header-create-order-btn"
          onClick={onOpenCreateOrder}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-all"
        >
          <PlusCircle className="h-4 w-4" />
          <span className="hidden md:inline">New Order</span>
        </button>

        {/* Notifications Popover */}
        <div className="relative" ref={notifRef}>
          <button
            id="notifications-btn"
            onClick={() => setNotifOpen(!notifOpen)}
            className="relative p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
            aria-label="Open notifications"
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 h-4 min-w-[16px] px-1 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl shadow-2xl border border-slate-200 py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
              <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-900">Operations Feed</h4>
                  <p className="text-[11px] text-slate-500">{unreadCount} unread alerts</p>
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllNotificationsRead}
                    className="text-[11px] font-medium text-blue-600 hover:text-blue-800"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                {notifications.length === 0 ? (
                  <div className="p-4 text-center text-xs text-slate-400">No recent notifications.</div>
                ) : (
                  notifications.map((notif) => (
                    <div
                      key={notif.id}
                      onClick={() => {
                        markNotificationRead(notif.id);
                        if (notif.link) {
                          navigate(notif.link);
                          setNotifOpen(false);
                        }
                      }}
                      className={`p-3 hover:bg-slate-50 cursor-pointer transition-colors flex gap-3 ${
                        !notif.read ? 'bg-blue-50/40' : ''
                      }`}
                    >
                      <div className="mt-0.5 shrink-0">
                        {notif.type === 'CRITICAL' && (
                          <div className="h-6 w-6 rounded-full bg-red-100 text-red-600 flex items-center justify-center">
                            <AlertTriangle className="h-3.5 w-3.5" />
                          </div>
                        )}
                        {notif.type === 'WARNING' && (
                          <div className="h-6 w-6 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center">
                            <Clock className="h-3.5 w-3.5" />
                          </div>
                        )}
                        {notif.type === 'SUCCESS' && (
                          <div className="h-6 w-6 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          </div>
                        )}
                        {notif.type === 'INFO' && (
                          <div className="h-6 w-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
                            <Info className="h-3.5 w-3.5" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="text-xs font-semibold text-slate-900 truncate">{notif.title}</p>
                          <span className="text-[10px] text-slate-400 shrink-0">{notif.timestamp}</span>
                        </div>
                        <p className="text-[11px] text-slate-600 mt-0.5 line-clamp-2">{notif.message}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="px-4 py-2 border-t border-slate-100 bg-slate-50 text-center">
                <button
                  onClick={() => {
                    navigate('/exceptions');
                    setNotifOpen(false);
                  }}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center justify-center gap-1 w-full"
                >
                  <span>View All Exceptions & Alerts</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* User Profile Badge */}
        <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-slate-200">
          <div className="h-8 w-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-xs">
            OS
          </div>
          <div className="text-left hidden lg:block">
            <p className="text-xs font-bold text-slate-800 leading-tight">Operations Lead</p>
            <p className="text-[10px] text-slate-500">Autonomous WMS</p>
          </div>
        </div>
      </div>
    </header>
  );
};
