import React, { useState, useMemo, useEffect } from 'react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  Sparkles,
  ShoppingBag,
  Clock,
  ShieldCheck,
  AlertTriangle,
  Building,
  ScanLine,
  Camera,
  Barcode as BarcodeIcon,
  Zap,
  CheckCircle2
} from 'lucide-react';
import { useWarehouse } from '../../context/WarehouseContext';
import { DecisionEngine } from '../../services/decisionEngine';
import { OrderItem, Product } from '../../types';
import { playScannerBeep } from '../../utils/audioEffects';

interface CreateOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialItems?: OrderItem[];
}

export const CreateOrderModal: React.FC<CreateOrderModalProps> = ({
  isOpen,
  onClose,
  initialItems
}) => {
  const { products, createNewOrder, showToast } = useWarehouse();

  const [customerName, setCustomerName] = useState('Apex Global Enterprises');
  const [customerTier, setCustomerTier] = useState<'Enterprise VIP' | 'Priority Plus' | 'Standard B2B' | 'Retail'>('Enterprise VIP');
  const [deliveryHours, setDeliveryHours] = useState(4); // 4 hours deadline
  const [selectedProductId, setSelectedProductId] = useState(products[3]?.id || 'P-104');
  const [quantity, setQuantity] = useState(1);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [notes, setNotes] = useState('Expedited order generated via WMS optical scanner manifest.');
  
  // Barcode Scanner Mode within Modal
  const [addMode, setAddMode] = useState<'dropdown' | 'barcode'>('barcode');
  const [barcodeQuery, setBarcodeQuery] = useState('');
  const [lastScannedFeedback, setLastScannedFeedback] = useState<string | null>(null);

  // Initialize or reset order items when modal opens
  useEffect(() => {
    if (isOpen) {
      if (initialItems && initialItems.length > 0) {
        setOrderItems(initialItems);
      } else if (orderItems.length === 0) {
        // Default sample item if empty
        const defaultProd = products.find((p) => p.id === 'P-104') || products[0];
        if (defaultProd) {
          setOrderItems([
            {
              productId: defaultProd.id,
              productName: defaultProd.name,
              sku: defaultProd.sku,
              quantityRequested: 2,
              quantityAllocated: 0,
              quantityPicked: 0,
              unitPrice: defaultProd.price,
              location: defaultProd.location
            }
          ]);
        }
      }
    }
  }, [isOpen, initialItems, products]);

  const addProductToOrder = (prod: Product, qtyToAdd: number = 1) => {
    playScannerBeep('success');
    setLastScannedFeedback(`Added ${qtyToAdd}x "${prod.name}" (${prod.sku})`);
    setTimeout(() => setLastScannedFeedback(null), 3000);

    setOrderItems((prev) => {
      const existingIndex = prev.findIndex((i) => i.productId === prod.id);
      if (existingIndex >= 0) {
        return prev.map((item, idx) =>
          idx === existingIndex
            ? { ...item, quantityRequested: item.quantityRequested + qtyToAdd }
            : item
        );
      } else {
        return [
          ...prev,
          {
            productId: prod.id,
            productName: prod.name,
            sku: prod.sku,
            quantityRequested: qtyToAdd,
            quantityAllocated: 0,
            quantityPicked: 0,
            unitPrice: prod.price,
            location: prod.location
          }
        ];
      }
    });
  };

  const handleBarcodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = barcodeQuery.trim();
    if (!raw) return;

    const found = products.find(
      (p) =>
        (p.barcode && p.barcode.toLowerCase() === raw.toLowerCase()) ||
        p.sku.toLowerCase() === raw.toLowerCase() ||
        p.id.toLowerCase() === raw.toLowerCase() ||
        p.name.toLowerCase().includes(raw.toLowerCase())
    );

    if (found) {
      addProductToOrder(found, 1);
      setBarcodeQuery('');
    } else {
      playScannerBeep('error');
      showToast(`Unknown Barcode: "${raw}" - SKU not found`);
    }
  };

  const handleDropdownAddItem = () => {
    const prod = products.find((p) => p.id === selectedProductId);
    if (!prod) return;
    addProductToOrder(prod, quantity);
  };

  const handleUpdateItemQuantity = (index: number, newQty: number) => {
    if (newQty <= 0) {
      handleRemoveItem(index);
      return;
    }
    setOrderItems((prev) =>
      prev.map((item, idx) =>
        idx === index ? { ...item, quantityRequested: newQty } : item
      )
    );
  };

  const handleRemoveItem = (index: number) => {
    setOrderItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  // Compute live priority simulation
  const simulatedDeadline = new Date(Date.now() + deliveryHours * 3600 * 1000).toISOString();
  const priorityBreakdown = useMemo(() => {
    return DecisionEngine.calculatePriority(
      {
        customerTier,
        deliveryDeadline: simulatedDeadline,
        createdAt: new Date().toISOString()
      },
      orderItems,
      products
    );
  }, [customerTier, deliveryHours, orderItems, products]);

  // Check if any product has shortage
  const shortageDetected = orderItems.some((item) => {
    const prod = products.find((p) => p.id === item.productId);
    return !prod || prod.availableStock < item.quantityRequested;
  });

  const totalOrderValue = orderItems.reduce(
    (sum, item) => sum + item.unitPrice * item.quantityRequested,
    0
  );
  const totalUnits = orderItems.reduce((sum, item) => sum + item.quantityRequested, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (orderItems.length === 0) {
      showToast('Please add at least 1 product item to the order');
      return;
    }

    const created = createNewOrder({
      customerName,
      customerTier,
      deliveryDeadline: simulatedDeadline,
      items: orderItems,
      notes
    });

    showToast(`Order ${created.orderNumber} created with ${totalUnits} units ($${totalOrderValue.toFixed(2)})`);
    onClose();
  };

  const sampleScanPresets = [
    { label: 'Scanner 2D', code: '8901030894101', sku: 'ELEC-SCAN-101' },
    { label: 'Nike Shoes', code: '8901030894104', sku: 'SHOE-NK-ZM-BLK-10' },
    { label: 'Shipping Boxes', code: '8901030894108', sku: 'PKG-BOX-181412' },
    { label: 'Utility Knife', code: '8901030894112', sku: 'TOOL-CUT-AUTO' },
    { label: 'Packing Tape', code: '8901030894114', sku: 'PKG-TAPE-6PK' },
    { label: 'Safety Vest', code: '8901030894118', sku: 'SAFE-VST-ORG-XL' }
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-3xl max-h-[94vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-blue-600/30 border border-blue-400/30 flex items-center justify-center text-blue-400">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Create New Warehouse Order</h3>
              <p className="text-xs text-slate-400">Optical Barcode Scanner, AI Priority Engine & Real-Time Stock Allocation</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1 text-xs">
          {/* Customer & SLA Settings */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider text-[11px] mb-1">
                Customer Name
              </label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none font-medium"
                placeholder="e.g. Apex Global Corp"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider text-[11px] mb-1">
                Customer Tier
              </label>
              <select
                value={customerTier}
                onChange={(e) => setCustomerTier(e.target.value as any)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none font-medium"
              >
                <option value="Enterprise VIP">Enterprise VIP (Guaranteed 4-hr SLA)</option>
                <option value="Priority Plus">Priority Plus (Same-day expedited)</option>
                <option value="Standard B2B">Standard B2B (Next-day)</option>
                <option value="Retail">Retail Consumer (Standard)</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase tracking-wider text-[11px] mb-1">
                Delivery Window
              </label>
              <select
                value={deliveryHours}
                onChange={(e) => setDeliveryHours(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none font-medium"
              >
                <option value={3}>Critical: In 3 Hours</option>
                <option value={6}>Same-Day: In 6 Hours</option>
                <option value={12}>Express: In 12 Hours</option>
                <option value={24}>Standard: In 24 Hours</option>
                <option value={48}>Economy: In 48 Hours</option>
              </select>
            </div>
          </div>

          {/* Add Product Items Section with Barcode Scanner & Dropdown Toggle */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <ScanLine className="h-4 w-4 text-blue-600" />
                <span>Add Products to Order Manifest</span>
              </h4>

              {/* Mode Switcher */}
              <div className="flex bg-slate-200/80 p-0.5 rounded-lg text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => setAddMode('barcode')}
                  className={`px-2.5 py-1 rounded-md transition-all flex items-center gap-1 ${
                    addMode === 'barcode'
                      ? 'bg-blue-600 text-white shadow-2xs font-bold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <BarcodeIcon className="h-3.5 w-3.5" />
                  <span>Scan Barcode</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAddMode('dropdown')}
                  className={`px-2.5 py-1 rounded-md transition-all flex items-center gap-1 ${
                    addMode === 'dropdown'
                      ? 'bg-blue-600 text-white shadow-2xs font-bold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Catalog Select</span>
                </button>
              </div>
            </div>

            {/* Barcode Scanner Input Form */}
            {addMode === 'barcode' ? (
              <div className="space-y-3">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <BarcodeIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Scan/Type Barcode or SKU (e.g. 8901030894101 or ELEC-SCAN-101)..."
                      value={barcodeQuery}
                      onChange={(e) => setBarcodeQuery(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleBarcodeSubmit(e);
                        }
                      }}
                      className="w-full pl-9 pr-4 py-2 bg-white border border-slate-300 rounded-lg text-xs font-mono focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleBarcodeSubmit}
                    disabled={!barcodeQuery.trim()}
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white rounded-lg font-bold flex items-center gap-1.5 transition-colors shadow-2xs"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Item</span>
                  </button>
                </div>

                {/* 1-Click Test Scanners */}
                <div>
                  <div className="flex items-center justify-between text-[10px] text-slate-500 font-bold uppercase mb-1.5">
                    <span className="flex items-center gap-1">
                      <Zap className="h-3 w-3 text-amber-500" />
                      <span>Quick Scan Presets (Click to Add to Order)</span>
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {sampleScanPresets.map((item) => (
                      <button
                        key={item.code}
                        type="button"
                        onClick={() => {
                          const p = products.find((prod) => prod.sku === item.sku);
                          if (p) addProductToOrder(p, 1);
                        }}
                        className="p-1.5 text-left rounded-lg bg-white border border-slate-200 hover:border-blue-400 hover:bg-blue-50/50 transition-all flex items-center justify-between group"
                      >
                        <div className="min-w-0 pr-1">
                          <p className="text-[11px] font-bold text-slate-800 truncate">{item.label}</p>
                          <p className="text-[10px] text-slate-400 font-mono">{item.sku}</p>
                        </div>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 group-hover:bg-blue-600 group-hover:text-white text-slate-600 font-bold">
                          +1
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {lastScannedFeedback && (
                  <div className="p-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold text-xs flex items-center gap-2 animate-in fade-in duration-100">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>{lastScannedFeedback}</span>
                  </div>
                )}
              </div>
            ) : (
              /* Dropdown Select Mode */
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1">
                  <select
                    value={selectedProductId}
                    onChange={(e) => setSelectedProductId(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-xs font-medium"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.availableStock} in stock • {p.location}) - ${p.price}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="w-24">
                  <input
                    type="number"
                    min="1"
                    max="500"
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-xs text-center font-bold"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleDropdownAddItem}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-bold flex items-center justify-center gap-1.5 transition-colors shadow-2xs"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Line Item</span>
                </button>
              </div>
            )}

            {/* Current Added Items List */}
            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between text-[11px] font-bold uppercase text-slate-500 border-b border-slate-200 pb-1">
                <span>Order Line Items ({orderItems.length} Products, {totalUnits} Total Units)</span>
                <span>Subtotal: ${totalOrderValue.toFixed(2)}</span>
              </div>

              {orderItems.length === 0 ? (
                <div className="p-4 rounded-lg bg-white border border-dashed border-slate-300 text-center text-slate-400">
                  <p>Order manifest is currently empty.</p>
                  <p className="text-[11px] mt-0.5 text-slate-500">Scan product barcodes above to populate this order.</p>
                </div>
              ) : (
                orderItems.map((item, idx) => {
                  const prod = products.find((p) => p.id === item.productId);
                  const isShort = prod && prod.availableStock < item.quantityRequested;

                  return (
                    <div
                      key={idx}
                      className={`p-3 rounded-lg border flex items-center justify-between gap-3 ${
                        isShort ? 'bg-red-50/70 border-red-200' : 'bg-white border-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        {/* Product Thumbnail */}
                        <div className="h-11 w-11 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden shrink-0">
                          <img
                            src={prod?.imageUrl || 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=150&auto=format&fit=crop&q=60'}
                            alt={item.productName}
                            className="h-full w-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900 truncate">{item.productName}</span>
                            {prod?.brand && (
                              <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-slate-100 text-slate-700 shrink-0">
                                {prod.brand}
                              </span>
                            )}
                            {isShort && (
                              <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-red-100 text-red-700 border border-red-200 shrink-0">
                                Shortage ({prod?.availableStock} avail / {item.quantityRequested} req)
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 mt-0.5 font-mono">
                            SKU: {item.sku} • {item.location} • ${item.unitPrice} / unit
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        {/* Quantity Controls */}
                        <div className="flex items-center border border-slate-300 rounded-lg bg-white overflow-hidden shadow-2xs">
                          <button
                            type="button"
                            onClick={() => handleUpdateItemQuantity(idx, item.quantityRequested - 1)}
                            className="p-1 hover:bg-slate-100 text-slate-600"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <input
                            type="number"
                            min="1"
                            value={item.quantityRequested}
                            onChange={(e) =>
                              handleUpdateItemQuantity(idx, parseInt(e.target.value) || 1)
                            }
                            className="w-12 text-center text-xs font-bold text-slate-900 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handleUpdateItemQuantity(idx, item.quantityRequested + 1)}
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
                          onClick={() => handleRemoveItem(idx)}
                          className="p-1 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50"
                          title="Remove item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block font-bold text-slate-700 uppercase tracking-wider text-[11px] mb-1">
              Order Notes & Handling Instructions
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
              placeholder="Notes..."
            />
          </div>

          {/* Live AI Priority Engine Calculation Feedback */}
          <div className="p-4 rounded-xl bg-indigo-50/80 border border-indigo-200 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-indigo-600" />
                <h4 className="font-bold text-indigo-950 uppercase tracking-wide text-[11px]">
                  Real-Time AI Priority Breakdown
                </h4>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-600">Calculated Priority:</span>
                <span
                  className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full ${
                    priorityBreakdown.level === 'CRITICAL'
                      ? 'bg-red-600 text-white'
                      : priorityBreakdown.level === 'HIGH'
                      ? 'bg-amber-500 text-white'
                      : 'bg-blue-600 text-white'
                  }`}
                >
                  {priorityBreakdown.level} ({priorityBreakdown.score}/100)
                </span>
              </div>
            </div>

            <p className="text-indigo-900 font-medium">{priorityBreakdown.recommendation}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-indigo-900/80 pt-1">
              <div>• {priorityBreakdown.factors.customerTier.description}</div>
              <div>• {priorityBreakdown.factors.deliveryDeadline.description}</div>
              <div>• {priorityBreakdown.factors.stockAvailability.description}</div>
              <div>• Total Units: {totalUnits} (${totalOrderValue.toFixed(2)})</div>
            </div>

            {shortageDetected && (
              <div className="p-2.5 rounded-lg bg-amber-100/90 border border-amber-300 text-amber-950 font-medium flex items-center gap-2 text-xs mt-2">
                <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0" />
                <span>
                  Inventory shortage detected on one or more lines. The autonomous AI Decision Center will offer substitute recommendations during allocation.
                </span>
              </div>
            )}
          </div>
        </form>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <div className="text-xs text-slate-500 font-semibold">
            {orderItems.length} SKUs • {totalUnits} Units • Total: <strong className="text-slate-900 text-sm">${totalOrderValue.toFixed(2)}</strong>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-white transition-colors"
            >
              Cancel
            </button>

            <button
              onClick={handleSubmit}
              disabled={orderItems.length === 0}
              className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold shadow-xs transition-colors flex items-center gap-1.5"
            >
              <Sparkles className="h-4 w-4 text-amber-300" />
              <span>Create Order & Run Autonomous Pipeline</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
