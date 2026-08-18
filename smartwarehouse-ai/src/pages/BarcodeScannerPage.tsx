import React, { useState, useMemo } from 'react';
import {
  ScanLine,
  Boxes,
  Sparkles,
  History,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Zap,
  ArrowRight,
  ShieldCheck,
  Tag,
  ShoppingBag,
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  Clock,
  Building,
  Check,
  Barcode as BarcodeIcon
} from 'lucide-react';
import { useWarehouse } from '../context/WarehouseContext';
import { LiveCameraScanner } from '../components/scanner/LiveCameraScanner';
import { ProductScannedDetails } from '../components/scanner/ProductScannedDetails';
import { Product, OrderItem } from '../types';
import { DecisionEngine } from '../services/decisionEngine';

interface ScanHistoryItem {
  id: string;
  barcode: string;
  productName: string;
  sku: string;
  timestamp: string;
  status: 'FOUND' | 'UNKNOWN';
}

export const BarcodeScannerPage: React.FC = () => {
  const {
    products,
    orders,
    adjustProductStock,
    reorderProduct,
    createNewOrder,
    openCreateOrderModal,
    showToast
  } = useWarehouse();

  // Mode: Lookup vs Order Builder
  const [scannerWorkMode, setScannerWorkMode] = useState<'lookup' | 'order_builder'>('order_builder');

  const [scannedProduct, setScannedProduct] = useState<Product | null>(products[0] || null);
  const [rawScannedCode, setRawScannedCode] = useState<string | null>(products[0]?.barcode || '8901030894101');
  
  // Live Draft Order State for direct scanning
  const [customerName, setCustomerName] = useState('Apex Global Distribution');
  const [customerTier, setCustomerTier] = useState<'Enterprise VIP' | 'Priority Plus' | 'Standard B2B' | 'Retail'>('Priority Plus');
  const [deliveryHours, setDeliveryHours] = useState(4);
  const [orderDraftItems, setOrderDraftItems] = useState<OrderItem[]>([
    {
      productId: products[0]?.id || 'P-101',
      productName: products[0]?.name || 'Industrial Barcode Scanner Pro 2D',
      sku: products[0]?.sku || 'ELEC-SCAN-101',
      quantityRequested: 2,
      quantityAllocated: 0,
      quantityPicked: 0,
      unitPrice: products[0]?.price || 249.99,
      location: products[0]?.location || 'Zone A - Shelf A-03'
    }
  ]);
  const [orderNotes, setOrderNotes] = useState('Scanned live via Optical Barcode Workstation.');

  const [scanHistory, setScanHistory] = useState<ScanHistoryItem[]>([
    {
      id: 'h-1',
      barcode: '8901030894101',
      productName: 'Industrial Barcode Scanner Pro 2D',
      sku: 'ELEC-SCAN-101',
      timestamp: 'Just now',
      status: 'FOUND'
    },
    {
      id: 'h-2',
      barcode: '8901030894104',
      productName: 'Nike Air Zoom Running Shoes - Black',
      sku: 'SHOE-NK-ZM-BLK-10',
      timestamp: '2 mins ago',
      status: 'FOUND'
    },
  ]);

  // Add a product to the active Order Draft
  const handleAddToOrderDraft = (product: Product, quantityToAdd: number = 1) => {
    setOrderDraftItems((prev) => {
      const existingIndex = prev.findIndex((i) => i.productId === product.id);
      if (existingIndex >= 0) {
        return prev.map((item, idx) =>
          idx === existingIndex
            ? { ...item, quantityRequested: item.quantityRequested + quantityToAdd }
            : item
        );
      } else {
        return [
          ...prev,
          {
            productId: product.id,
            productName: product.name,
            sku: product.sku,
            quantityRequested: quantityToAdd,
            quantityAllocated: 0,
            quantityPicked: 0,
            unitPrice: product.price,
            location: product.location
          }
        ];
      }
    });
    showToast(`Added ${quantityToAdd}x "${product.name}" to Order Manifest`);
  };

  const handleUpdateDraftItemQty = (index: number, newQty: number) => {
    if (newQty <= 0) {
      setOrderDraftItems((prev) => prev.filter((_, idx) => idx !== index));
      return;
    }
    setOrderDraftItems((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, quantityRequested: newQty } : item))
    );
  };

  const handleRemoveDraftItem = (index: number) => {
    setOrderDraftItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleProductScanned = (product: Product, rawCode: string) => {
    setScannedProduct(product);
    setRawScannedCode(rawCode);

    const newItem: ScanHistoryItem = {
      id: `scan-${Date.now()}`,
      barcode: rawCode,
      productName: product.name,
      sku: product.sku,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      status: 'FOUND'
    };

    setScanHistory((prev) => [newItem, ...prev.slice(0, 7)]);

    // If in Order Builder mode, automatically append scanned item to order draft
    if (scannerWorkMode === 'order_builder') {
      handleAddToOrderDraft(product, 1);
    } else {
      showToast(`Scanned: ${product.name} (${product.sku})`);
    }
  };

  const handleScanError = (rawCode: string) => {
    const newItem: ScanHistoryItem = {
      id: `scan-${Date.now()}`,
      barcode: rawCode,
      productName: 'Unknown SKU / Barcode',
      sku: rawCode,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      status: 'UNKNOWN'
    };

    setScanHistory((prev) => [newItem, ...prev.slice(0, 7)]);
    showToast(`Unknown Barcode: ${rawCode} - Not in inventory`);
  };

  const handleSelectFromHistory = (item: ScanHistoryItem) => {
    const prod = products.find(
      (p) =>
        (p.barcode && p.barcode.toLowerCase() === item.barcode.toLowerCase()) ||
        p.sku.toLowerCase() === item.sku.toLowerCase()
    );
    if (prod) {
      setScannedProduct(prod);
      setRawScannedCode(item.barcode);
    }
  };

  // Compute live priority calculation for order builder
  const simulatedDeadline = new Date(Date.now() + deliveryHours * 3600 * 1000).toISOString();
  const priorityBreakdown = useMemo(() => {
    return DecisionEngine.calculatePriority(
      {
        customerTier,
        deliveryDeadline: simulatedDeadline,
        createdAt: new Date().toISOString()
      },
      orderDraftItems,
      products
    );
  }, [customerTier, deliveryHours, orderDraftItems, products]);

  const totalDraftUnits = orderDraftItems.reduce((acc, i) => acc + i.quantityRequested, 0);
  const totalDraftValue = orderDraftItems.reduce((acc, i) => acc + i.unitPrice * i.quantityRequested, 0);

  const handleFinalizeAndCreateOrder = () => {
    if (orderDraftItems.length === 0) {
      showToast('Order draft is empty. Scan barcodes to add items.');
      return;
    }

    const created = createNewOrder({
      customerName,
      customerTier,
      deliveryDeadline: simulatedDeadline,
      items: orderDraftItems,
      notes: orderNotes
    });

    showToast(`Order ${created.orderNumber} successfully launched with ${totalDraftUnits} units!`);
    setOrderDraftItems([]);
  };

  const handleOpenFullModalWithDraft = () => {
    openCreateOrderModal(orderDraftItems);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Barcode Scanner & Order Manifest Engine
            </h1>
            <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-200">
              Live Lens Active
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Scan physical barcodes with camera lens or USB reader to instantly add products to new orders and view real-time product intelligence.
          </p>
        </div>

        {/* Mode Selector & Quick Summary Chips */}
        <div className="flex items-center gap-2">
          {/* Workstation Mode Switcher */}
          <div className="flex bg-white p-1 rounded-xl border border-slate-200 shadow-2xs text-xs font-semibold">
            <button
              onClick={() => setScannerWorkMode('order_builder')}
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                scannerWorkMode === 'order_builder'
                  ? 'bg-blue-600 text-white shadow-2xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ShoppingCart className="h-3.5 w-3.5" />
              <span>Scan-to-Order Mode</span>
              {orderDraftItems.length > 0 && (
                <span className="ml-1 px-1.5 py-0.2 rounded-full bg-white text-blue-600 font-extrabold text-[10px]">
                  {totalDraftUnits}
                </span>
              )}
            </button>
            <button
              onClick={() => setScannerWorkMode('lookup')}
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                scannerWorkMode === 'lookup'
                  ? 'bg-blue-600 text-white shadow-2xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Boxes className="h-3.5 w-3.5" />
              <span>Catalog Lookup</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Split-Screen Workstation Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Side: Optical Barcode Scanner + Stream History (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <LiveCameraScanner
            products={products}
            onProductScanned={handleProductScanned}
            onScanError={handleScanError}
            activeScannedProduct={scannedProduct}
          />

          {/* Mode Banner */}
          <div className="p-3 rounded-xl bg-slate-900 text-white flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
              <span className="font-bold">
                {scannerWorkMode === 'order_builder'
                  ? 'Auto-Add to Order Draft Active'
                  : 'Catalog Inspection Mode'}
              </span>
            </div>
            <span className="text-[10px] text-slate-400 font-mono">
              {scannerWorkMode === 'order_builder' ? 'Scan = Add +1 Unit' : 'Scan = View Info'}
            </span>
          </div>

          {/* Recent Scan History Feed */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                <History className="h-3.5 w-3.5 text-slate-500" />
                <span>Recent Scan Stream</span>
              </span>
              <button
                onClick={() => setScanHistory([])}
                className="text-[10px] font-semibold text-slate-400 hover:text-slate-600"
              >
                Clear Log
              </button>
            </div>

            <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1 divide-y divide-slate-100">
              {scanHistory.length === 0 ? (
                <p className="text-xs text-slate-400 py-3 text-center">No scans recorded in this session.</p>
              ) : (
                scanHistory.map((item) => {
                  const isCurrent = scannedProduct?.sku === item.sku;
                  return (
                    <div
                      key={item.id}
                      onClick={() => handleSelectFromHistory(item)}
                      className={`pt-1.5 first:pt-0 pb-1.5 px-2 rounded-lg flex items-center justify-between cursor-pointer transition-colors ${
                        isCurrent
                          ? 'bg-blue-50/80 font-bold text-blue-900'
                          : 'hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <div className="min-w-0 pr-2">
                        <p className="text-xs truncate font-medium">{item.productName}</p>
                        <p className="text-[10px] text-slate-500 font-mono">
                          {item.barcode} • {item.sku}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <span
                          className={`text-[9px] px-1.5 py-0.2 rounded font-bold uppercase ${
                            item.status === 'FOUND'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {item.status}
                        </span>
                        <p className="text-[9px] text-slate-400 mt-0.5 font-mono">{item.timestamp}</p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Product Details & Active Order Builder Cart (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          {/* Active Order Draft Builder Panel */}
          {scannerWorkMode === 'order_builder' && (
            <div className="bg-white rounded-2xl border border-blue-200 shadow-sm p-5 space-y-4 animate-in fade-in duration-150">
              {/* Order Header / Meta */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="h-9 w-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
                    <ShoppingBag className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-slate-900">
                      Live Order Draft Manifest
                    </h2>
                    <p className="text-xs text-slate-500">
                      {orderDraftItems.length} Products • {totalDraftUnits} Total Units • <strong className="text-slate-900">${totalDraftValue.toFixed(2)}</strong>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                      priorityBreakdown.level === 'CRITICAL'
                        ? 'bg-red-600 text-white'
                        : priorityBreakdown.level === 'HIGH'
                        ? 'bg-amber-500 text-white'
                        : 'bg-blue-600 text-white'
                    }`}
                  >
                    AI Priority: {priorityBreakdown.level} ({priorityBreakdown.score}/100)
                  </span>
                </div>
              </div>

              {/* Order Configuration Bar */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs bg-slate-50 p-3 rounded-xl border border-slate-200">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                    Customer Account
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                    Customer Tier
                  </label>
                  <select
                    value={customerTier}
                    onChange={(e) => setCustomerTier(e.target.value as any)}
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg font-medium text-slate-900 focus:outline-none text-xs"
                  >
                    <option value="Enterprise VIP">Enterprise VIP (4hr SLA)</option>
                    <option value="Priority Plus">Priority Plus (Same-Day)</option>
                    <option value="Standard B2B">Standard B2B (Next-Day)</option>
                    <option value="Retail">Retail Consumer</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                    Delivery Deadline
                  </label>
                  <select
                    value={deliveryHours}
                    onChange={(e) => setDeliveryHours(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg font-medium text-slate-900 focus:outline-none text-xs"
                  >
                    <option value={3}>Critical: 3 Hours</option>
                    <option value={6}>Same-Day: 6 Hours</option>
                    <option value={12}>Express: 12 Hours</option>
                    <option value={24}>Standard: 24 Hours</option>
                  </select>
                </div>
              </div>

              {/* Scanned Order Items Manifest */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] font-bold uppercase text-slate-500">
                  <span>Scanned Items ({orderDraftItems.length})</span>
                  <span>Subtotal: ${totalDraftValue.toFixed(2)}</span>
                </div>

                {orderDraftItems.length === 0 ? (
                  <div className="p-6 rounded-xl bg-slate-50 border-2 border-dashed border-slate-200 text-center space-y-2">
                    <BarcodeIcon className="h-8 w-8 mx-auto text-slate-400" />
                    <p className="text-xs font-semibold text-slate-700">Order draft is ready for scanning.</p>
                    <p className="text-[11px] text-slate-500">
                      Aim the camera scanner at product barcodes to instantly add line items to this order.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                    {orderDraftItems.map((item, idx) => {
                      const prod = products.find((p) => p.id === item.productId);
                      const isShort = prod && prod.availableStock < item.quantityRequested;

                      return (
                        <div
                          key={idx}
                          className={`p-2.5 rounded-xl border flex items-center justify-between gap-3 text-xs transition-colors ${
                            isShort ? 'bg-red-50/80 border-red-200' : 'bg-slate-50 border-slate-200'
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-900 truncate">{item.productName}</span>
                              {isShort && (
                                <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-red-100 text-red-700 shrink-0">
                                  Shortage ({prod?.availableStock} avail)
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-slate-500 font-mono mt-0.5">
                              {item.sku} • {item.location} • ${item.unitPrice} / unit
                            </p>
                          </div>

                          <div className="flex items-center gap-2.5 shrink-0">
                            {/* Quantity Controls */}
                            <div className="flex items-center border border-slate-300 rounded-lg bg-white overflow-hidden shadow-2xs">
                              <button
                                type="button"
                                onClick={() => handleUpdateDraftItemQty(idx, item.quantityRequested - 1)}
                                className="p-1 hover:bg-slate-100 text-slate-600"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="w-9 text-center font-bold text-xs text-slate-900">
                                {item.quantityRequested}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleUpdateDraftItemQty(idx, item.quantityRequested + 1)}
                                className="p-1 hover:bg-slate-100 text-slate-600"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>

                            <span className="font-bold text-xs text-slate-900 w-16 text-right">
                              ${(item.unitPrice * item.quantityRequested).toFixed(2)}
                            </span>

                            <button
                              type="button"
                              onClick={() => handleRemoveDraftItem(idx)}
                              className="p-1 text-slate-400 hover:text-red-600 rounded-md hover:bg-red-50"
                              title="Delete Item"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Action Buttons for Order Draft */}
              <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2">
                <button
                  onClick={handleOpenFullModalWithDraft}
                  disabled={orderDraftItems.length === 0}
                  className="w-full sm:w-auto px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-50 text-slate-800 text-xs font-bold transition-all flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
                  <span>Customize in Full Modal</span>
                </button>

                <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                  {orderDraftItems.length > 0 && (
                    <button
                      onClick={() => setOrderDraftItems([])}
                      className="px-3 py-2 text-xs font-semibold text-slate-500 hover:text-slate-800"
                    >
                      Clear Draft
                    </button>
                  )}

                  <button
                    onClick={handleFinalizeAndCreateOrder}
                    disabled={orderDraftItems.length === 0}
                    className="w-full sm:w-auto px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold shadow-sm transition-all flex items-center justify-center gap-1.5"
                  >
                    <Check className="h-4 w-4" />
                    <span>Create & Launch Order ({totalDraftUnits} Units)</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Scanned Product Information Display */}
          <ProductScannedDetails
            product={scannedProduct}
            allProducts={products}
            orders={orders}
            onAdjustStock={adjustProductStock}
            onReorderStock={reorderProduct}
            onAddToOrderDraft={handleAddToOrderDraft}
            rawScannedCode={rawScannedCode}
          />
        </div>
      </div>
    </div>
  );
};
