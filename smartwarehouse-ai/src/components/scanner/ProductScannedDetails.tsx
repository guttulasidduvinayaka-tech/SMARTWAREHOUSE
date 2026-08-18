import React, { useState } from 'react';
import {
  Boxes,
  MapPin,
  Tag,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  TrendingUp,
  Scale,
  Package,
  Layers,
  Printer,
  Edit3,
  Plus,
  Minus,
  ArrowRight,
  ShieldAlert,
  Clock,
  ExternalLink,
  Copy,
  Check,
  Building,
  RefreshCw,
  ShoppingBag,
  ShoppingCart,
  Star,
  StarHalf,
  Maximize2,
  ShieldCheck,
  Thermometer,
  Shield,
  FileText,
  Eye
} from 'lucide-react';
import { Product, Order, InventoryStatus, OrderItem } from '../../types';
import { BarcodeVisualizer } from './BarcodeVisualizer';
import { PrintLabelModal } from './PrintLabelModal';
import { ProductDetailModal } from '../products/ProductDetailModal';
import { DecisionEngine } from '../../services/decisionEngine';
import { useWarehouse } from '../../context/WarehouseContext';

interface ProductScannedDetailsProps {
  product: Product | null;
  allProducts: Product[];
  orders: Order[];
  onAdjustStock: (productId: string, deltaAvailable: number, deltaDamaged?: number) => void;
  onReorderStock: (productId: string, quantity: number) => void;
  onAddToOrderDraft?: (product: Product, quantity: number) => void;
  rawScannedCode?: string | null;
}

export const ProductScannedDetails: React.FC<ProductScannedDetailsProps> = ({
  product,
  allProducts,
  orders,
  onAdjustStock,
  onReorderStock,
  onAddToOrderDraft,
  rawScannedCode
}) => {
  const { openCreateOrderModal, showToast } = useWarehouse();

  const [printModalOpen, setPrintModalOpen] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [orderQuantity, setOrderQuantity] = useState<number>(1);
  const [adjustAmount, setAdjustAmount] = useState<number>(1);
  const [adjustReason, setAdjustReason] = useState<string>('Cycle Count Audit');
  const [adjustMode, setAdjustMode] = useState<'add' | 'remove' | 'damage'>('add');
  const [showAdjustPanel, setShowAdjustPanel] = useState(false);
  const [copiedSku, setCopiedSku] = useState(false);
  const [copiedBarcode, setCopiedBarcode] = useState(false);
  const [addedToast, setAddedToast] = useState(false);

  if (!product) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-xs flex flex-col items-center justify-center text-center h-full min-h-[420px] space-y-4">
        <div className="h-16 w-16 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shadow-sm animate-pulse">
          <Boxes className="h-8 w-8" />
        </div>
        <div className="max-w-sm">
          <h3 className="text-base font-bold text-slate-900">Scanned Product Information</h3>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            Scan any physical barcode using the optical camera lens on the left, type an SKU or click one of the
            sample test chips to load real-time product intelligence and add it directly to a new order.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 w-full max-w-sm pt-4 border-t border-slate-100 text-left">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[10px] uppercase font-bold text-slate-400">Supported Formats</span>
            <p className="text-xs font-bold text-slate-800 mt-0.5">EAN-13, UPC, Code 128, QR</p>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[10px] uppercase font-bold text-slate-400">Response SLA</span>
            <p className="text-xs font-bold text-emerald-600 mt-0.5">&lt; 25ms Telemetry Lookup</p>
          </div>
        </div>
      </div>
    );
  }

  // Damaged = Red, Healthy = Nature Green, Out of Stock = Yellow Green, Low Stock = Blue
  const getStatusPresentation = (status: InventoryStatus, available: number, minStock: number, damaged: number) => {
    if (damaged > 0 && available === 0) {
      return {
        label: 'Damaged / Quarantined',
        color: '#ef4444',
        badgeClass: 'bg-red-100 text-red-800 border-red-300 font-bold',
        bannerClass: 'bg-red-500/10 border-red-500/30 text-red-900',
        dotClass: 'bg-red-500'
      };
    }
    if (available === 0 || status === 'OUT_OF_STOCK') {
      return {
        label: 'Out of Stock',
        color: '#84cc16',
        badgeClass: 'bg-lime-100 text-lime-900 border-lime-300 font-bold',
        bannerClass: 'bg-lime-500/10 border-lime-500/30 text-lime-950',
        dotClass: 'bg-lime-500'
      };
    }
    if (available <= minStock || status === 'LOW_STOCK') {
      return {
        label: 'Low Stock Alert',
        color: '#2563eb',
        badgeClass: 'bg-blue-100 text-blue-800 border-blue-300 font-bold',
        bannerClass: 'bg-blue-500/10 border-blue-500/30 text-blue-900',
        dotClass: 'bg-blue-600'
      };
    }
    return {
      label: 'Healthy Stock',
      color: '#16a34a',
      badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300 font-bold',
      bannerClass: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-900',
      dotClass: 'bg-emerald-600'
    };
  };

  const statusInfo = getStatusPresentation(
    product.status,
    product.availableStock,
    product.minStock,
    product.damagedStock
  );

  const barcodeVal = product.barcode || `8901030894${product.id.replace(/\D/g, '').padStart(3, '0')}`;

  const activeMatchingOrders = orders.filter((o) =>
    o.items.some((item) => item.productId === product.id || item.sku === product.sku) &&
    !['DELIVERED', 'DISPATCHED'].includes(o.status)
  );

  const substitutes = DecisionEngine.findSimilarProducts(product, allProducts);
  const totalValue = product.price * (product.availableStock + product.reservedStock);

  const handleCopySku = () => {
    navigator.clipboard.writeText(product.sku);
    setCopiedSku(true);
    setTimeout(() => setCopiedSku(false), 2000);
  };

  const handleCopyBarcode = () => {
    navigator.clipboard.writeText(barcodeVal);
    setCopiedBarcode(true);
    setTimeout(() => setCopiedBarcode(false), 2000);
  };

  const handleApplyStockAdjustment = () => {
    if (adjustMode === 'add') {
      onAdjustStock(product.id, adjustAmount, 0);
    } else if (adjustMode === 'remove') {
      onAdjustStock(product.id, -Math.min(adjustAmount, product.availableStock), 0);
    } else if (adjustMode === 'damage') {
      const transferCount = Math.min(adjustAmount, product.availableStock);
      onAdjustStock(product.id, -transferCount, transferCount);
    }
    setShowAdjustPanel(false);
  };

  // Add to Order handlers
  const handleAddToActiveDraft = () => {
    if (onAddToOrderDraft) {
      onAddToOrderDraft(product, orderQuantity);
    }
    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 2500);
    showToast(`Added ${orderQuantity}x "${product.name}" to Order Draft`);
  };

  const handleOpenNewOrderModal = () => {
    const initialItem: OrderItem = {
      productId: product.id,
      productName: product.name,
      sku: product.sku,
      quantityRequested: orderQuantity,
      quantityAllocated: 0,
      quantityPicked: 0,
      unitPrice: product.price,
      location: product.location
    };
    openCreateOrderModal([initialItem]);
  };

  const renderStars = (rating: number = 4.5) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalf = rating % 1 >= 0.4;

    for (let i = 0; i < fullStars; i++) {
      stars.push(<Star key={`full-${i}`} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />);
    }
    if (hasHalf && stars.length < 5) {
      stars.push(<StarHalf key="half" className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />);
    }
    while (stars.length < 5) {
      stars.push(<Star key={`empty-${stars.length}`} className="h-3.5 w-3.5 text-slate-300" />);
    }
    return stars;
  };

  const allImages = [
    product.imageUrl || 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=500&auto=format&fit=crop&q=60',
    ...(product.additionalImages || [])
  ];

  const currentDisplayImage = allImages[activeImageIdx] || allImages[0];

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex flex-col space-y-5 p-5">
      {/* Top Banner with Decoded Confirmation & Status Badge */}
      <div className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${statusInfo.bannerClass}`}>
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-white shadow-2xs border border-slate-200 flex items-center justify-center shrink-0">
            <span className={`h-3.5 w-3.5 rounded-full ${statusInfo.dotClass} animate-pulse`} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className={`text-xs px-2.5 py-0.5 rounded-full border ${statusInfo.badgeClass}`}>
                {statusInfo.label}
              </span>
              {rawScannedCode && (
                <span className="text-[11px] font-mono text-slate-500 font-semibold">
                  Scanned: {rawScannedCode}
                </span>
              )}
            </div>
            <h2 className="text-base font-extrabold text-slate-900 mt-1 leading-snug">
              {product.name}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setPrintModalOpen(true)}
            className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-all"
          >
            <Printer className="h-3.5 w-3.5 text-slate-600" />
            <span>Print Label</span>
          </button>
          <button
            onClick={() => setShowAdjustPanel(!showAdjustPanel)}
            className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-all"
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>Adjust Stock</span>
          </button>
        </div>
      </div>

      {/* Visual Product Identification & Inspection Dossier Card */}
      <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-50 to-white border border-slate-200 shadow-2xs">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Main Visual Image + Thumbnail Selector */}
          <div className="md:w-56 flex flex-col gap-2 shrink-0">
            <div className="relative h-44 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden group">
              <img
                src={currentDisplayImage}
                alt={product.name}
                className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=500&auto=format&fit=crop&q=60';
                }}
              />
              {product.brand && (
                <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-slate-900/85 text-white text-[10px] font-bold tracking-wide shadow-xs">
                  {product.brand}
                </span>
              )}
              <button
                onClick={() => setDetailModalOpen(true)}
                className="absolute bottom-2 right-2 px-2 py-1 rounded-md bg-white/95 hover:bg-white text-slate-800 text-[10px] font-bold flex items-center gap-1 shadow-sm transition-all"
              >
                <Maximize2 className="h-3 w-3 text-blue-600" />
                <span>360° / Gallery</span>
              </button>
            </div>

            {/* Thumbnail Strip */}
            {allImages.length > 1 && (
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {allImages.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`h-10 w-10 rounded-lg border overflow-hidden shrink-0 transition-all ${
                      activeImageIdx === idx
                        ? 'border-blue-600 ring-2 ring-blue-500/30'
                        : 'border-slate-200 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img}
                      alt="thumbnail"
                      className="h-full w-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Physical Verification & Specs Dossier */}
          <div className="flex-1 flex flex-col justify-between space-y-2.5">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800 uppercase tracking-wide">
                    {product.productType || product.category}
                  </span>
                  {product.modelNumber && (
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">
                      Model: {product.modelNumber}
                    </span>
                  )}
                </div>

                {/* Rating Badge */}
                <div className="flex items-center gap-1.5 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-lg">
                  <div className="flex items-center">{renderStars(product.rating || 4.7)}</div>
                  <span className="text-xs font-extrabold text-amber-900">
                    {(product.rating || 4.7).toFixed(1)}
                  </span>
                  <span className="text-[10px] text-amber-700">
                    ({product.reviewCount || 48} reviews)
                  </span>
                </div>
              </div>

              {product.description && (
                <p className="text-xs text-slate-600 mt-2 line-clamp-2 leading-relaxed">
                  {product.description}
                </p>
              )}

              {/* Physical Storage & Handling Badges */}
              <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                {product.storageCondition && (
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 flex items-center gap-1">
                    <Thermometer className="h-3 w-3 text-blue-600" />
                    <span>{product.storageCondition}</span>
                  </span>
                )}
                {product.handlingInstructions && product.handlingInstructions.map((rule, idx) => (
                  <span
                    key={idx}
                    className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1"
                  >
                    <ShieldCheck className="h-3 w-3 text-emerald-600" />
                    <span>{rule}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-200/80">
              <span className="text-xs text-slate-500">
                Bin Location: <strong className="text-slate-900">{product.location}</strong> ({product.zone})
              </span>
              <button
                type="button"
                onClick={() => setDetailModalOpen(true)}
                className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-all"
              >
                <FileText className="h-3.5 w-3.5 text-blue-400" />
                <span>Full Product Dossier & Specs</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Primary Highlighted Action: Add Scanned Product to New Order */}
      <div className="p-4 rounded-xl bg-blue-50/80 border border-blue-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-4 w-4 text-blue-600" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-blue-950">
              Add Scanned Product to New Order
            </h3>
          </div>
          <p className="text-xs text-blue-800">
            Available to allocate: <strong className="text-slate-900">{product.availableStock} units</strong> (${product.price.toFixed(2)}/ea)
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Quantity Selector */}
          <div className="flex items-center border border-blue-300 rounded-lg bg-white overflow-hidden shadow-2xs">
            <button
              type="button"
              onClick={() => setOrderQuantity((q) => Math.max(1, q - 1))}
              className="px-2 py-1 hover:bg-slate-100 text-slate-600"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <input
              type="number"
              min="1"
              max={product.availableStock || 999}
              value={orderQuantity}
              onChange={(e) => setOrderQuantity(Math.max(1, parseInt(e.target.value) || 1))}
              className="w-12 text-center text-xs font-bold text-slate-900 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setOrderQuantity((q) => q + 1)}
              className="px-2 py-1 hover:bg-slate-100 text-slate-600"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Add to Draft Cart Button */}
          {onAddToOrderDraft && (
            <button
              type="button"
              onClick={handleAddToActiveDraft}
              className="px-3.5 py-1.5 rounded-lg bg-white border border-blue-300 hover:bg-blue-100/70 text-blue-900 text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-all"
            >
              <ShoppingCart className="h-3.5 w-3.5 text-blue-600" />
              <span>{addedToast ? 'Added to Cart ✓' : 'Add to Order Draft'}</span>
            </button>
          )}

          {/* Launch Full Create Order Modal Pre-Filled */}
          <button
            type="button"
            onClick={handleOpenNewOrderModal}
            className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Create New Order</span>
          </button>
        </div>
      </div>

      {/* Stock Adjustment Drawer */}
      {showAdjustPanel && (
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-300 space-y-3 animate-in fade-in zoom-in-95 duration-100">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-slate-900">Manual Stock Adjustment</h4>
            <span className="text-[10px] text-slate-500 font-mono">Current Available: {product.availableStock}</span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => setAdjustMode('add')}
              className={`p-2 rounded-lg border text-xs font-bold flex items-center justify-center gap-1 transition-all ${
                adjustMode === 'add'
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Receive (+Stock)</span>
            </button>
            <button
              onClick={() => setAdjustMode('remove')}
              className={`p-2 rounded-lg border text-xs font-bold flex items-center justify-center gap-1 transition-all ${
                adjustMode === 'remove'
                  ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              <Minus className="h-3.5 w-3.5" />
              <span>Deduct (-Stock)</span>
            </button>
            <button
              onClick={() => setAdjustMode('damage')}
              className={`p-2 rounded-lg border text-xs font-bold flex items-center justify-center gap-1 transition-all ${
                adjustMode === 'damage'
                  ? 'bg-red-600 text-white border-red-600 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              <span>Flag Damaged</span>
            </button>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex-1">
              <label className="text-[10px] font-bold uppercase text-slate-500">Adjustment Quantity</label>
              <input
                type="number"
                min={1}
                max={1000}
                value={adjustAmount}
                onChange={(e) => setAdjustAmount(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-full mt-1 px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex-[2]">
              <label className="text-[10px] font-bold uppercase text-slate-500">Audit Reason / Note</label>
              <input
                type="text"
                value={adjustReason}
                onChange={(e) => setAdjustReason(e.target.value)}
                placeholder="Reason for change..."
                className="w-full mt-1 px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              onClick={() => setShowAdjustPanel(false)}
              className="px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
            >
              Cancel
            </button>
            <button
              onClick={handleApplyStockAdjustment}
              className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs"
            >
              Confirm Adjustment
            </button>
          </div>
        </div>
      )}

      {/* Main Grid: Barcode Visualizer + Core Specs */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Left: Barcode Graphic (5 cols) */}
        <div className="md:col-span-5 flex flex-col items-center justify-center p-4 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-2">
          <BarcodeVisualizer value={barcodeVal} sku={product.sku} className="w-full max-w-[240px]" />
          <div className="flex items-center gap-2 text-xs">
            <button
              onClick={handleCopyBarcode}
              className="px-2.5 py-1 rounded-md bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 font-mono text-[11px] flex items-center gap-1 font-semibold"
            >
              {copiedBarcode ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
              <span>{copiedBarcode ? 'Copied' : 'Copy Barcode'}</span>
            </button>
            <button
              onClick={handleCopySku}
              className="px-2.5 py-1 rounded-md bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 font-mono text-[11px] flex items-center gap-1 font-semibold"
            >
              {copiedSku ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
              <span>{copiedSku ? 'Copied' : 'Copy SKU'}</span>
            </button>
          </div>
        </div>

        {/* Right: Key Specs & Pricing (7 cols) */}
        <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[10px] font-bold uppercase text-slate-400">Unit Price</span>
            <p className="text-lg font-black text-slate-900 mt-0.5">${product.price.toFixed(2)}</p>
            <span className="text-[10px] text-slate-500">MSRP standard</span>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[10px] font-bold uppercase text-slate-400">Inventory Value</span>
            <p className="text-lg font-black text-slate-900 mt-0.5">${totalValue.toLocaleString()}</p>
            <span className="text-[10px] text-slate-500">On-hand asset</span>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[10px] font-bold uppercase text-slate-400">Daily Demand</span>
            <p className="text-lg font-black text-slate-900 mt-0.5">{product.avgDailyDemand} <span className="text-xs font-normal text-slate-500">units/d</span></p>
            <span className="text-[10px] text-emerald-600 font-semibold">Velocity: High</span>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[10px] font-bold uppercase text-slate-400">Weight & Mass</span>
            <p className="text-sm font-bold text-slate-800 mt-1">{product.weightKg ? `${product.weightKg} kg` : '0.85 kg'}</p>
            <span className="text-[10px] text-slate-400">Single piece</span>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[10px] font-bold uppercase text-slate-400">Dimensions</span>
            <p className="text-sm font-bold text-slate-800 mt-1">
              {product.dimensions
                ? `${product.dimensions.length}x${product.dimensions.width}x${product.dimensions.height} cm`
                : '32x22x12 cm'}
            </p>
            <span className="text-[10px] text-slate-400">Standard Box</span>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-[10px] font-bold uppercase text-slate-400">Reorder Batch</span>
            <p className="text-sm font-bold text-slate-800 mt-1">+{product.recommendedReorderQty} units</p>
            <span className="text-[10px] text-slate-400">Safety MOQ</span>
          </div>
        </div>
      </div>

      {/* Real-Time Stock Quantities Breakdown */}
      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
            <Boxes className="h-4 w-4 text-blue-600" />
            <span>Stock Quantities & Buffer Thresholds</span>
          </span>
          <span className="text-xs font-semibold text-slate-500">
            Total In Facility: <strong className="text-slate-900">{product.availableStock + product.reservedStock + product.damagedStock}</strong>
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {/* Available */}
          <div className="p-3 rounded-lg bg-white border border-slate-200">
            <div className="flex items-center justify-between text-slate-500 mb-0.5">
              <span className="text-[10px] font-bold uppercase">Available to Pick</span>
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
            </div>
            <p className="text-xl font-black text-emerald-700">{product.availableStock}</p>
            <span className="text-[10px] text-slate-400">In primary bins</span>
          </div>

          {/* Reserved */}
          <div className="p-3 rounded-lg bg-white border border-slate-200">
            <div className="flex items-center justify-between text-slate-500 mb-0.5">
              <span className="text-[10px] font-bold uppercase">Allocated in Waves</span>
              <span className="h-2 w-2 rounded-full bg-blue-500" />
            </div>
            <p className="text-xl font-black text-blue-700">{product.reservedStock}</p>
            <span className="text-[10px] text-slate-400">Locked in orders</span>
          </div>

          {/* Damaged / Quarantine */}
          <div className="p-3 rounded-lg bg-white border border-slate-200">
            <div className="flex items-center justify-between text-slate-500 mb-0.5">
              <span className="text-[10px] font-bold uppercase">Damaged / Quarantine</span>
              <span className="h-2 w-2 rounded-full bg-red-500" />
            </div>
            <p className="text-xl font-black text-red-700">{product.damagedStock}</p>
            <span className="text-[10px] text-slate-400">Restricted units</span>
          </div>

          {/* Min Safety Stock */}
          <div className="p-3 rounded-lg bg-white border border-slate-200">
            <div className="flex items-center justify-between text-slate-500 mb-0.5">
              <span className="text-[10px] font-bold uppercase">Safety Reorder Point</span>
              <span className="h-2 w-2 rounded-full bg-amber-500" />
            </div>
            <p className="text-xl font-black text-amber-700">{product.reorderLevel}</p>
            <span className="text-[10px] text-slate-400">Min safe: {product.minStock}</span>
          </div>
        </div>

        {/* Visual Fill Gauge */}
        <div className="space-y-1 pt-1">
          <div className="flex justify-between text-[11px] font-medium text-slate-600">
            <span>Safety Stock Coverage</span>
            <span>{((product.availableStock / Math.max(1, product.minStock * 2)) * 100).toFixed(0)}% Capacity</span>
          </div>
          <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden flex">
            <div
              className="bg-emerald-500 h-full transition-all"
              style={{
                width: `${Math.min(100, (product.availableStock / Math.max(1, product.minStock * 2)) * 100)}%`
              }}
            />
            {product.damagedStock > 0 && (
              <div
                className="bg-red-500 h-full transition-all"
                style={{
                  width: `${Math.min(20, (product.damagedStock / Math.max(1, product.minStock * 2)) * 100)}%`
                }}
              />
            )}
          </div>
        </div>
      </div>

      {/* Warehouse Spatial Locator */}
      <div className="p-4 rounded-xl bg-slate-900 text-white space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-blue-400" />
            <h4 className="text-xs font-bold tracking-tight">Warehouse Bin & Spatial Coordinates</h4>
          </div>
          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30">
            {product.zone} • {product.location}
          </span>
        </div>

        {/* 4-Zone Facility Visual Mini Map */}
        <div className="grid grid-cols-4 gap-2 pt-1">
          {(['Zone A', 'Zone B', 'Zone C', 'Zone D'] as const).map((z) => {
            const isTargetZone = product.zone === z;
            return (
              <div
                key={z}
                className={`p-2.5 rounded-lg border text-center transition-all ${
                  isTargetZone
                    ? 'bg-blue-600/30 border-blue-400 ring-2 ring-blue-500/40 text-white font-bold'
                    : 'bg-slate-800/60 border-slate-700/60 text-slate-400'
                }`}
              >
                <div className="flex items-center justify-center gap-1">
                  <span className={`h-2 w-2 rounded-full ${isTargetZone ? 'bg-blue-400 animate-ping' : 'bg-slate-600'}`} />
                  <span className="text-xs font-bold">{z}</span>
                </div>
                <p className="text-[10px] text-slate-300 mt-1 font-mono">
                  {isTargetZone ? product.location.replace(/Zone [A-D] - /, '') : 'Aisles 01-20'}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Active Orders Requiring This Scanned SKU */}
      {activeMatchingOrders.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-amber-600" />
              <span>Active Orders Allocated ({activeMatchingOrders.length})</span>
            </span>
            <span className="text-xs text-blue-600 font-semibold">Wave Integration</span>
          </div>

          <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
            {activeMatchingOrders.map((ord) => {
              const matchedItem = ord.items.find((i) => i.productId === product.id || i.sku === product.sku);
              return (
                <div
                  key={ord.id}
                  className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between text-xs hover:bg-slate-100/70 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-blue-600">{ord.orderNumber}</span>
                    <span className="font-semibold text-slate-800">{ord.customerName}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono font-bold text-slate-700">
                      Req: {matchedItem?.quantityRequested || 1} • Alloc: {matchedItem?.quantityAllocated || 0}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-200 text-slate-800 font-bold">
                      {ord.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* AI Substitutes Matrix */}
      {substitutes.length > 0 && (
        <div className="space-y-2 pt-1 border-t border-slate-100">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-indigo-600" />
              <span>AI Ranked Compatible Substitutes</span>
            </span>
            <span className="text-xs text-indigo-600 font-semibold">Shortage Mitigation</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {substitutes.slice(0, 2).map((sub) => (
              <div
                key={sub.productId}
                className="p-3 rounded-xl border border-indigo-200 bg-indigo-50/40 text-xs flex flex-col justify-between space-y-1.5"
              >
                <div className="flex items-start justify-between gap-1">
                  <div>
                    <p className="font-bold text-slate-900 line-clamp-1">{sub.name}</p>
                    <p className="text-[10px] text-slate-500 font-mono">SKU: {sub.sku}</p>
                  </div>
                  <span className="text-[11px] font-black text-indigo-700 shrink-0">
                    {sub.similarity}% Fit
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] pt-1 border-t border-indigo-200/60">
                  <span className="text-emerald-700 font-bold">{sub.stock} in stock</span>
                  <span className="text-slate-500 font-mono">Rec: {sub.recommendationScore}/100</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal for Printing Thermal Label */}
      <PrintLabelModal
        product={product}
        isOpen={printModalOpen}
        onClose={() => setPrintModalOpen(false)}
      />

      {/* Full Product Specifications & 360 Gallery Dossier Modal */}
      <ProductDetailModal
        product={product}
        isOpen={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
      />
    </div>
  );
};
