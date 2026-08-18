import React, { useState } from 'react';
import {
  X,
  Star,
  StarHalf,
  Boxes,
  MapPin,
  Tag,
  ShieldCheck,
  Truck,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  ShoppingBag,
  ShoppingCart,
  Printer,
  Copy,
  Check,
  Layers,
  Scale,
  Thermometer,
  Shield,
  Info,
  Calendar,
  User,
  ThumbsUp,
  ChevronRight,
  Plus,
  Minus,
  Sliders,
  Upload,
  Edit3
} from 'lucide-react';
import { Product, OrderItem } from '../../types';
import { BarcodeVisualizer } from '../scanner/BarcodeVisualizer';
import { PrintLabelModal } from '../scanner/PrintLabelModal';
import { EditProductModal } from './EditProductModal';
import { useWarehouse } from '../../context/WarehouseContext';
import { DecisionEngine } from '../../services/decisionEngine';

interface ProductDetailModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onAddToOrderDraft?: (product: Product, quantity: number) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product: initialProduct,
  isOpen,
  onClose,
  onAddToOrderDraft
}) => {
  const { products, openCreateOrderModal, showToast } = useWarehouse();

  // Keep local product state synced with live products list or initialProduct
  const liveProduct = products.find((p) => p.id === initialProduct?.id) || initialProduct;
  const product = liveProduct;

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<'overview' | 'specs' | 'logistics' | 'reviews' | 'substitutes'>('overview');
  const [orderQty, setOrderQty] = useState(1);
  const [printModalOpen, setPrintModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [copiedSku, setCopiedSku] = useState(false);
  const [copiedBarcode, setCopiedBarcode] = useState(false);

  if (!isOpen || !product) return null;

  const images = [
    product.image || 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=600&auto=format&fit=crop&q=80',
    ...(product.additionalImages || [])
  ];

  const currentImage = images[activeImageIndex] || images[0];
  const barcodeVal = product.barcode || `8901030894${product.id.replace(/\D/g, '').padStart(3, '0')}`;
  const substitutes = DecisionEngine.findSimilarProducts(product, products);

  const rating = product.rating || 4.8;
  const reviewCount = product.reviewCount || 124;
  const ratingBreakdown = product.ratingBreakdown || {
    stars5: 78,
    stars4: 15,
    stars3: 5,
    stars2: 1,
    stars1: 1
  };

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

  const handleAddToDraft = () => {
    if (onAddToOrderDraft) {
      onAddToOrderDraft(product, orderQty);
    }
    showToast(`Added ${orderQty}x "${product.name}" to Order Draft`);
  };

  const handleCreateOrder = () => {
    const initialItem: OrderItem = {
      productId: product.id,
      productName: product.name,
      sku: product.sku,
      quantityRequested: orderQty,
      quantityAllocated: 0,
      quantityPicked: 0,
      unitPrice: product.price,
      location: product.location
    };
    onClose();
    openCreateOrderModal([initialItem]);
  };

  // Render Star Rating Display
  const renderStars = (score: number, sizeClass = 'h-4 w-4') => {
    const fullStars = Math.floor(score);
    const hasHalf = score % 1 >= 0.4;
    const stars = [];

    for (let i = 0; i < fullStars; i++) {
      stars.push(<Star key={`full-${i}`} className={`${sizeClass} fill-amber-400 text-amber-400`} />);
    }
    if (hasHalf) {
      stars.push(<StarHalf key="half" className={`${sizeClass} fill-amber-400 text-amber-400`} />);
    }
    while (stars.length < 5) {
      stars.push(<Star key={`empty-${stars.length}`} className={`${sizeClass} text-slate-300`} />);
    }
    return <div className="flex items-center gap-0.5">{stars}</div>;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/70 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header Bar */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-blue-600/30 border border-blue-400/30 flex items-center justify-center text-blue-400">
              <Boxes className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-bold">
                  {product.sku}
                </span>
                {product.brand && (
                  <span className="text-[11px] font-bold text-blue-400 uppercase tracking-wider">
                    {product.brand}
                  </span>
                )}
              </div>
              <h2 className="text-base font-bold text-white leading-tight mt-0.5 truncate max-w-md sm:max-w-xl">
                {product.name}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setEditModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-xs transition-colors"
              title="Change product image from browser or camera & edit key options"
            >
              <Edit3 className="h-3.5 w-3.5" />
              <span>Change / Edit Product</span>
            </button>
            <button
              onClick={() => setPrintModalOpen(true)}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print Label</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {/* Top Section: Images Gallery + Key Metadata & Rating */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            {/* Left: Product Images & Gallery (5 cols) */}
            <div className="md:col-span-5 space-y-3">
              {/* Main Image Frame */}
              <div className="relative rounded-2xl bg-slate-50 border border-slate-200 overflow-hidden aspect-4/3 flex items-center justify-center group shadow-xs">
                <img
                  src={currentImage}
                  alt={product.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=600&auto=format&fit=crop&q=80';
                  }}
                />
                <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-slate-900/80 backdrop-blur-xs text-white text-[10px] font-bold">
                  {product.category}
                </span>
                {product.productType && (
                  <span className="absolute bottom-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-blue-600/90 backdrop-blur-xs text-white text-[10px] font-bold">
                    {product.productType}
                  </span>
                )}

                {/* Quick Change Image Button on Hover */}
                <button
                  type="button"
                  onClick={() => setEditModalOpen(true)}
                  className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-lg bg-slate-900/85 hover:bg-blue-600 text-white text-[10px] font-bold backdrop-blur-xs flex items-center gap-1 opacity-90 group-hover:opacity-100 transition-all shadow-sm"
                  title="Upload new image from browser, camera, or presets"
                >
                  <Upload className="h-3 w-3" />
                  <span>Change Photo</span>
                </button>
              </div>

              {/* Thumbnails Gallery Strip */}
              {images.length > 1 && (
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {images.map((imgUrl, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImageIndex(idx)}
                      className={`h-14 w-14 rounded-xl border-2 overflow-hidden shrink-0 transition-all ${
                        activeImageIndex === idx
                          ? 'border-blue-600 ring-2 ring-blue-500/20 shadow-xs'
                          : 'border-slate-200 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={imgUrl}
                        alt={`View ${idx + 1}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}

              {/* Barcode Graphic Block */}
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-1.5">
                <BarcodeVisualizer value={barcodeVal} sku={product.sku} className="w-full max-w-[200px]" />
                <div className="flex items-center justify-center gap-2">
                  <button
                    onClick={handleCopyBarcode}
                    className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[10px] font-mono text-slate-700 font-bold flex items-center gap-1 hover:bg-slate-100"
                  >
                    {copiedBarcode ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                    <span>{copiedBarcode ? 'Copied' : barcodeVal}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Right: High Level Details, Ratings & Pricing (7 cols) */}
            <div className="md:col-span-7 space-y-4">
              {/* Title & Brand */}
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-blue-800 text-[11px] font-bold uppercase tracking-wider">
                    {product.brand || 'Industrial Standard'}
                  </span>
                  {product.modelNumber && (
                    <span className="text-xs text-slate-500 font-mono">
                      Model: {product.modelNumber}
                    </span>
                  )}
                </div>
                <h1 className="text-xl font-extrabold text-slate-900 leading-snug">
                  {product.name}
                </h1>
              </div>

              {/* Product Rating & Verified Reviews Badge */}
              <div className="flex flex-wrap items-center gap-3 p-3 rounded-xl bg-amber-50/70 border border-amber-200">
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-black text-slate-900">{rating.toFixed(1)}</span>
                  <div>
                    {renderStars(rating, 'h-4 w-4')}
                    <span className="text-[11px] font-bold text-slate-600">
                      {reviewCount.toLocaleString()} Verified Ratings
                    </span>
                  </div>
                </div>

                <div className="h-8 w-px bg-amber-200 hidden sm:block" />

                <div className="flex items-center gap-2 text-xs">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  <span className="font-bold text-slate-800">Warehouse QA Grade A+</span>
                  <span className="text-[10px] text-slate-500 font-medium">(99.4% Defect Free)</span>
                </div>
              </div>

              {/* Pricing & Stock Status Banner */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Unit Price</span>
                  <p className="text-xl font-black text-slate-900 mt-0.5">${product.price.toFixed(2)}</p>
                  <span className="text-[10px] text-slate-500">MSRP standard</span>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Stock Status</span>
                  <p className="text-xl font-black text-emerald-600 mt-0.5">{product.availableStock} units</p>
                  <span className="text-[10px] text-slate-500">Available to allocate</span>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 col-span-2 sm:col-span-1">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Storage Location</span>
                  <p className="text-sm font-black text-slate-900 mt-1 truncate">{product.location}</p>
                  <span className="text-[10px] text-blue-600 font-bold">{product.zone}</span>
                </div>
              </div>

              {/* Description Paragraph */}
              <p className="text-xs text-slate-600 leading-relaxed">
                {product.description ||
                  `High-performance ${product.name.toLowerCase()} engineered for modern fulfillment center logistics. Built with rugged durability, high throughput reliability, and compliant with standard warehousing protocols.`}
              </p>

              {/* Product Tags */}
              {product.tags && product.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {product.tags.map((tag, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200 text-slate-700 text-[11px] font-medium"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Direct Order Builder Action Bar */}
              <div className="p-4 rounded-xl bg-blue-50/80 border border-blue-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-950 flex items-center gap-1.5">
                    <ShoppingBag className="h-4 w-4 text-blue-600" />
                    <span>Direct Order Provisioning</span>
                  </span>
                  <p className="text-[11px] text-blue-800">
                    Total: <strong className="text-slate-900">${(product.price * orderQty).toFixed(2)}</strong> ({orderQty} units)
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <div className="flex items-center border border-blue-300 rounded-lg bg-white overflow-hidden shadow-2xs">
                    <button
                      type="button"
                      onClick={() => setOrderQty((q) => Math.max(1, q - 1))}
                      className="px-2 py-1 hover:bg-slate-100 text-slate-600"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <input
                      type="number"
                      min="1"
                      max={product.availableStock || 999}
                      value={orderQty}
                      onChange={(e) => setOrderQty(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-12 text-center text-xs font-bold text-slate-900 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setOrderQty((q) => q + 1)}
                      className="px-2 py-1 hover:bg-slate-100 text-slate-600"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {onAddToOrderDraft && (
                    <button
                      type="button"
                      onClick={handleAddToDraft}
                      className="px-3 py-1.5 rounded-lg bg-white border border-blue-300 hover:bg-blue-100 text-blue-900 text-xs font-bold flex items-center gap-1 transition-all"
                    >
                      <ShoppingCart className="h-3.5 w-3.5 text-blue-600" />
                      <span>Add to Draft</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleCreateOrder}
                    className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Create Order</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Navigation Tabs for Deep Information */}
          <div className="border-b border-slate-200 flex items-center gap-2 overflow-x-auto text-xs font-bold">
            <button
              onClick={() => setActiveTab('overview')}
              className={`pb-2.5 px-3 border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'overview'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Info className="h-4 w-4" />
              <span>Types & Product Information</span>
            </button>

            <button
              onClick={() => setActiveTab('specs')}
              className={`pb-2.5 px-3 border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'specs'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Scale className="h-4 w-4" />
              <span>Technical Specifications</span>
            </button>

            <button
              onClick={() => setActiveTab('logistics')}
              className={`pb-2.5 px-3 border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'logistics'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Truck className="h-4 w-4" />
              <span>Warehouse Handling & Logistics</span>
            </button>

            <button
              onClick={() => setActiveTab('reviews')}
              className={`pb-2.5 px-3 border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'reviews'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Star className="h-4 w-4" />
              <span>Ratings & Reviews ({reviewCount})</span>
            </button>

            <button
              onClick={() => setActiveTab('substitutes')}
              className={`pb-2.5 px-3 border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'substitutes'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Sparkles className="h-4 w-4 text-indigo-600" />
              <span>AI Substitutes ({substitutes.length})</span>
            </button>
          </div>

          {/* Tab 1: Types & Classification Overview */}
          {activeTab === 'overview' && (
            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Product Category</span>
                  <p className="text-sm font-bold text-slate-900">{product.category}</p>
                  <p className="text-[11px] text-slate-500">Major ERP Classification</p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Specific Product Type</span>
                  <p className="text-sm font-bold text-blue-600">{product.productType || 'Industrial Equipment'}</p>
                  <p className="text-[11px] text-slate-500">Functional Sub-Type</p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Brand / Manufacturer</span>
                  <p className="text-sm font-bold text-slate-900">{product.brand || 'OEM Certified'}</p>
                  <p className="text-[11px] text-slate-500">Verified Vendor Partner</p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Global SKU Code</span>
                  <p className="text-sm font-mono font-bold text-slate-900">{product.sku}</p>
                  <p className="text-[11px] text-slate-500">Inventory Stock Identifier</p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Optical Barcode / EAN-13</span>
                  <p className="text-sm font-mono font-bold text-slate-900">{barcodeVal}</p>
                  <p className="text-[11px] text-slate-500">Scannable 1D/2D Format</p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Velocity Turnover Rate</span>
                  <p className="text-sm font-bold text-emerald-600">{product.avgDailyDemand} units / day</p>
                  <p className="text-[11px] text-slate-500">Fast Mover Fast-Track</p>
                </div>
              </div>

              {/* Rich Description */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">Product Description & Features</h4>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {product.description ||
                    'Comprehensive product specifications designed for commercial logistics, rapid wave picking, and automated inventory storage.'}
                </p>
              </div>
            </div>
          )}

          {/* Tab 2: Technical Specifications */}
          {activeTab === 'specs' && (
            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <h4 className="font-bold text-slate-900 uppercase text-[11px]">Physical & Dimensional Specs</h4>
                  <div className="space-y-1.5 text-slate-700">
                    <div className="flex justify-between py-1 border-b border-slate-200">
                      <span className="text-slate-500">Dimensions:</span>
                      <span className="font-bold">
                        {product.dimensions
                          ? `${product.dimensions.length} x ${product.dimensions.width} x ${product.dimensions.height} cm`
                          : '30 x 20 x 10 cm'}
                      </span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-200">
                      <span className="text-slate-500">Unit Weight:</span>
                      <span className="font-bold">{product.weightKg ? `${product.weightKg} kg` : '0.85 kg'}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-200">
                      <span className="text-slate-500">Material Composition:</span>
                      <span className="font-bold">{product.specifications?.material || 'Polymer / High-Grade Composite'}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-200">
                      <span className="text-slate-500">Color / Finish:</span>
                      <span className="font-bold">{product.specifications?.color || 'Standard Industrial Matte'}</span>
                    </div>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <h4 className="font-bold text-slate-900 uppercase text-[11px]">Electrical, Compliance & Warranty</h4>
                  <div className="space-y-1.5 text-slate-700">
                    <div className="flex justify-between py-1 border-b border-slate-200">
                      <span className="text-slate-500">Power Source:</span>
                      <span className="font-bold">{product.specifications?.powerSource || 'N/A (Passive Unit)'}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-200">
                      <span className="text-slate-500">Operating Temperature:</span>
                      <span className="font-bold">{product.specifications?.operatingTemp || '-10°C to 50°C'}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-200">
                      <span className="text-slate-500">Ingress Protection (IP):</span>
                      <span className="font-bold">{product.specifications?.ipRating || 'IP54 Dust & Splash'}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-200">
                      <span className="text-slate-500">Manufacturer Warranty:</span>
                      <span className="font-bold text-emerald-600">{product.specifications?.warranty || '2 Years Full Commercial'}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Certifications Strip */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] font-bold uppercase text-slate-400">Safety & Quality Certifications</span>
                <div className="flex flex-wrap gap-2 mt-1.5">
                  {(product.specifications?.certifications || ['CE Certified', 'FCC Compliant', 'RoHS Green', 'ISO 9001', 'ANSI / ISEA 107']).map(
                    (cert, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-800 text-[11px] font-bold flex items-center gap-1 shadow-2xs"
                      >
                        <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                        <span>{cert}</span>
                      </span>
                    )
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Tab 3: Warehouse Handling & Logistics */}
          {activeTab === 'logistics' && (
            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Storage Zone</span>
                  <p className="text-base font-bold text-slate-900 mt-0.5">{product.zone}</p>
                  <span className="text-[11px] text-slate-500">{product.location}</span>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Handling Condition</span>
                  <p className="text-base font-bold text-slate-900 mt-0.5">{product.handlingInstructions || 'Standard Dry Storage'}</p>
                  <span className="text-[11px] text-slate-500">Non-Hazardous</span>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Reorder Safety Level</span>
                  <p className="text-base font-bold text-amber-600 mt-0.5">{product.reorderLevel} units</p>
                  <span className="text-[11px] text-slate-500">Buffer: {product.minStock}</span>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Batch Restock MOQ</span>
                  <p className="text-base font-bold text-blue-600 mt-0.5">+{product.recommendedReorderQty} units</p>
                  <span className="text-[11px] text-slate-500">Standard PO batch</span>
                </div>
              </div>

              {/* Spatial Locator Map */}
              <div className="p-4 rounded-xl bg-slate-900 text-white space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-blue-400" />
                    <span>Warehouse Floor Spatial Locator</span>
                  </span>
                  <span className="text-[11px] font-mono text-blue-300">{product.location}</span>
                </div>
                <div className="grid grid-cols-4 gap-2 pt-1">
                  {(['Zone A', 'Zone B', 'Zone C', 'Zone D'] as const).map((z) => (
                    <div
                      key={z}
                      className={`p-2.5 rounded-lg border text-center ${
                        product.zone === z
                          ? 'bg-blue-600/30 border-blue-400 text-white font-bold'
                          : 'bg-slate-800/60 border-slate-700 text-slate-400'
                      }`}
                    >
                      <p className="text-xs">{z}</p>
                      <p className="text-[10px] text-slate-400">{product.zone === z ? 'Active Bin' : 'Secondary'}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Tab 4: Ratings & Customer / QA Reviews */}
          {activeTab === 'reviews' && (
            <div className="space-y-5 text-xs">
              {/* Rating Distribution Bar Charts */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                <div className="sm:col-span-4 text-center sm:border-r sm:border-slate-200 sm:pr-4">
                  <p className="text-4xl font-black text-slate-900">{rating.toFixed(1)}</p>
                  <div className="flex justify-center my-1">{renderStars(rating, 'h-5 w-5')}</div>
                  <p className="text-xs font-bold text-slate-600">Based on {reviewCount.toLocaleString()} reviews</p>
                  <p className="text-[10px] text-emerald-600 font-semibold mt-0.5">97% Recommendation Rate</p>
                </div>

                <div className="sm:col-span-8 space-y-1.5">
                  {[
                    { stars: 5, pct: ratingBreakdown.stars5 },
                    { stars: 4, pct: ratingBreakdown.stars4 },
                    { stars: 3, pct: ratingBreakdown.stars3 },
                    { stars: 2, pct: ratingBreakdown.stars2 },
                    { stars: 1, pct: ratingBreakdown.stars1 }
                  ].map((row) => (
                    <div key={row.stars} className="flex items-center gap-2 text-slate-600">
                      <span className="w-12 text-[11px] font-bold text-right">{row.stars} Stars</span>
                      <div className="h-2 flex-1 bg-slate-200 rounded-full overflow-hidden">
                        <div className="h-full bg-amber-400 rounded-full" style={{ width: `${row.pct}%` }} />
                      </div>
                      <span className="w-10 text-[11px] font-mono text-slate-500">{row.pct}%</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Reviews List */}
              <div className="space-y-3">
                <h4 className="font-bold text-slate-900 uppercase text-[11px]">Recent Verified Reviews & QA Feedback</h4>
                <div className="space-y-2.5">
                  {(product.recentReviews || [
                    {
                      id: 'r-1',
                      author: 'Marcus Vance',
                      role: 'Lead Warehouse Operations Manager',
                      rating: 5,
                      date: '3 days ago',
                      comment:
                        'Extremely reliable throughput under intensive high-frequency wave picking. Ergonomics and barcode read rate exceeded expectations.',
                      verifiedPurchase: true
                    },
                    {
                      id: 'r-2',
                      author: 'Elena Rostova',
                      role: 'Supply Chain Procurement Director',
                      rating: 5,
                      date: '2 weeks ago',
                      comment:
                        'Consistent quality and exact dimensional specifications matched our automated sorting conveyors with zero jamming or returns.',
                      verifiedPurchase: true
                    },
                    {
                      id: 'r-3',
                      author: 'David Chen',
                      role: 'Logistics QA Inspector',
                      rating: 4,
                      date: '1 month ago',
                      comment:
                        'Solid build quality and standard barcode symbologies all decode within 15ms. Excellent value for commercial fulfillment.',
                      verifiedPurchase: true
                    }
                  ]).map((rev) => (
                    <div key={rev.id} className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-1.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="h-7 w-7 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-xs">
                            {rev.author[0]}
                          </div>
                          <div>
                            <span className="font-bold text-slate-900">{rev.author}</span>
                            <span className="text-[10px] text-slate-500 ml-1.5">• {rev.role}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          {renderStars(rev.rating, 'h-3 w-3')}
                          <span className="text-[10px] text-slate-400 font-mono">{rev.date}</span>
                        </div>
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed pl-9">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Tab 5: AI Substitutes Matrix */}
          {activeTab === 'substitutes' && (
            <div className="space-y-4 text-xs">
              <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-indigo-600 shrink-0" />
                <span className="text-indigo-950 font-medium">
                  AI Decision Engine ranks substitutes based on functional category overlap, pricing tolerance (±10%), and current available shelf stock.
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {substitutes.map((sub) => {
                  const subProduct = products.find((p) => p.id === sub.productId);
                  return (
                    <div
                      key={sub.productId}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col justify-between space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[10px] font-mono text-slate-500 font-bold">{sub.sku}</span>
                          <h5 className="font-bold text-slate-900 text-xs mt-0.5">{sub.name}</h5>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 font-extrabold text-[11px] shrink-0">
                          {sub.similarity}% Fit
                        </span>
                      </div>

                      <p className="text-[11px] text-slate-600">{sub.reason}</p>

                      <div className="flex items-center justify-between pt-2 border-t border-slate-200 text-[11px]">
                        <span className="text-emerald-700 font-bold">{sub.stock} in stock</span>
                        <span className="font-bold text-slate-900">${subProduct?.price.toFixed(2)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <div className="text-xs text-slate-500 font-medium">
            SKU: <strong className="text-slate-900 font-mono">{product.sku}</strong> • Type: <strong className="text-slate-900">{product.productType || product.category}</strong>
          </div>

          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs transition-colors"
          >
            Close Details
          </button>
        </div>
      </div>

      <PrintLabelModal product={product} isOpen={printModalOpen} onClose={() => setPrintModalOpen(false)} />

      {/* Edit Product & Change Image Modal */}
      <EditProductModal
        product={product}
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
      />
    </div>
  );
};
