import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Boxes,
  Search,
  Sparkles,
  Layers,
  ArrowRight,
  Scale,
  MapPin,
  Tag,
  CheckCircle2,
  DollarSign,
  ScanLine,
  Printer,
  Copy,
  Check,
  Star,
  StarHalf,
  Info,
  Maximize2,
  ShoppingBag,
  ShieldCheck,
  Thermometer,
  Shield,
  FileText,
  Edit3,
  Upload
} from 'lucide-react';
import { useWarehouse } from '../context/WarehouseContext';
import { Product } from '../types';
import { DecisionEngine } from '../services/decisionEngine';
import { BarcodeVisualizer } from '../components/scanner/BarcodeVisualizer';
import { PrintLabelModal } from '../components/scanner/PrintLabelModal';
import { ProductDetailModal } from '../components/products/ProductDetailModal';
import { EditProductModal } from '../components/products/EditProductModal';

export const ProductsPage: React.FC = () => {
  const { products, openCreateOrderModal } = useWarehouse();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(products[0] || null);
  const [printModalOpen, setPrintModalOpen] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [detailModalProduct, setDetailModalProduct] = useState<Product | null>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editModalProduct, setEditModalProduct] = useState<Product | null>(null);
  const [copied, setCopied] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  // Keep selected product in sync with live context updates
  const activeSelectedProduct = products.find((p) => p.id === selectedProduct?.id) || selectedProduct || products[0] || null;

  const categories = ['ALL', ...Array.from(new Set(products.map((p) => p.category)))];

  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.brand && p.brand.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (p.productType && p.productType.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (p.barcode && p.barcode.includes(searchQuery));

    const matchesCat = selectedCategory === 'ALL' || p.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  const substitutes = selectedProduct
    ? DecisionEngine.findSimilarProducts(selectedProduct, products)
    : [];

  const barcodeVal =
    selectedProduct?.barcode ||
    (selectedProduct ? `8901030894${selectedProduct.id.replace(/\D/g, '').padStart(3, '0')}` : '');

  const handleCopyBarcode = () => {
    if (!barcodeVal) return;
    navigator.clipboard.writeText(barcodeVal);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleOpenDetailModal = (productToView: Product) => {
    setDetailModalProduct(productToView);
    setDetailModalOpen(true);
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Product Catalog & Detailed Specifications
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Rich product dossiers including multi-angle photos, verified customer ratings, technical specs, handling rules & AI substitutes.
          </p>
        </div>

        <button
          onClick={() => navigate('/scanner')}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs transition-all shrink-0"
        >
          <ScanLine className="h-4 w-4 text-emerald-400" />
          <span>Launch Barcode Scanner Lens</span>
        </button>
      </div>

      {/* Category Pills Filter */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
              selectedCategory === cat
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {cat === 'ALL' ? 'All Products' : cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Product List (5 cols) */}
        <div className="lg:col-span-5 space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search product, SKU, brand, or barcode..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div className="space-y-2.5 max-h-[75vh] overflow-y-auto pr-1">
            {filteredProducts.map((prod) => {
              const isSelected = selectedProduct?.id === prod.id;
              const prodBarcode = prod.barcode || `8901030894${prod.id.replace(/\D/g, '').padStart(3, '0')}`;
              const rating = prod.rating || 4.7;
              const reviewCount = prod.reviewCount || 45;

              return (
                <div
                  key={prod.id}
                  onClick={() => setSelectedProduct(prod)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer flex gap-3.5 ${
                    isSelected
                      ? 'bg-blue-50/70 border-blue-500 ring-2 ring-blue-500/20'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {/* Thumbnail Image */}
                  <div className="h-20 w-20 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden shrink-0 relative group">
                    <img
                      src={prod.imageUrl || 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=300&auto=format&fit=crop&q=60'}
                      alt={prod.name}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=300&auto=format&fit=crop&q=60';
                      }}
                    />
                    {prod.brand && (
                      <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-slate-900/80 text-white text-[9px] font-bold tracking-wider">
                        {prod.brand}
                      </span>
                    )}
                  </div>

                  {/* Body Info */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 uppercase">
                          {prod.productType || prod.category}
                        </span>
                        <span className="font-black text-xs text-slate-900">${prod.price.toFixed(2)}</span>
                      </div>

                      <h3 className="font-bold text-xs text-slate-900 line-clamp-1 mt-1">{prod.name}</h3>

                      {/* Ratings */}
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <div className="flex items-center">{renderStars(rating)}</div>
                        <span className="text-[10px] font-bold text-slate-700">{rating.toFixed(1)}</span>
                        <span className="text-[10px] text-slate-400">({reviewCount})</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1.5 border-t border-slate-100 mt-1">
                      <span className="font-mono text-[10px] text-slate-400 truncate max-w-[120px]">
                        SKU: {prod.sku}
                      </span>
                      <div className="flex items-center gap-2">
                        <span
                          className={`font-semibold text-[11px] ${
                            prod.availableStock <= prod.minStock ? 'text-blue-600 font-bold' : 'text-emerald-600'
                          }`}
                        >
                          {prod.availableStock} in stock
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenDetailModal(prod);
                          }}
                          className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold flex items-center gap-1 transition-all"
                        >
                          <Maximize2 className="h-2.5 w-2.5" />
                          <span>Dossier</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Product Detailing & AI Substitute Matrix (7 cols) */}
        {selectedProduct ? (
          <div className="lg:col-span-7 space-y-5">
            {/* Main Product Card */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-5">
              {/* Top Row with Image Gallery Preview and Summary */}
              <div className="flex flex-col sm:flex-row gap-5">
                {/* Large Product Image Preview */}
                <div className="sm:w-48 h-48 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden relative group shrink-0">
                  <img
                    src={selectedProduct.imageUrl || 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=400&auto=format&fit=crop&q=60'}
                    alt={selectedProduct.name}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=400&auto=format&fit=crop&q=60';
                    }}
                  />
                  {selectedProduct.brand && (
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-slate-900/85 text-white text-[10px] font-bold tracking-wide shadow-xs">
                      {selectedProduct.brand}
                    </span>
                  )}
                  <button
                    onClick={() => handleOpenDetailModal(selectedProduct)}
                    className="absolute bottom-2 right-2 px-2.5 py-1 rounded-lg bg-white/95 hover:bg-white text-slate-800 text-xs font-bold flex items-center gap-1 shadow-sm transition-all"
                  >
                    <Maximize2 className="h-3 w-3 text-blue-600" />
                    <span>View Gallery</span>
                  </button>
                </div>

                {/* Main Product Metadata */}
                <div className="flex-1 flex flex-col justify-between space-y-2">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800 uppercase">
                        {selectedProduct.productType || selectedProduct.category}
                      </span>
                      <span className="text-xl font-black text-slate-900">${selectedProduct.price.toFixed(2)}</span>
                    </div>

                    <h2 className="text-base sm:text-lg font-bold text-slate-900 mt-1 leading-snug">
                      {selectedProduct.name}
                    </h2>

                    <p className="text-xs text-slate-500 font-mono mt-0.5">
                      ID: {selectedProduct.id} • SKU: {selectedProduct.sku}
                      {selectedProduct.modelNumber ? ` • Model: ${selectedProduct.modelNumber}` : ''}
                    </p>

                    {/* Rating Overview */}
                    <div className="flex items-center gap-2 mt-2">
                      <div className="flex items-center">{renderStars(selectedProduct.rating || 4.7)}</div>
                      <span className="text-xs font-extrabold text-slate-800">
                        {(selectedProduct.rating || 4.7).toFixed(1)}
                      </span>
                      <span className="text-xs text-slate-400">
                        ({selectedProduct.reviewCount || 48} verified reviews)
                      </span>
                    </div>
                  </div>

                  {/* Tags */}
                  {selectedProduct.tags && selectedProduct.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {selectedProduct.tags.map((tag) => (
                        <span key={tag} className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-medium">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                    <button
                      onClick={() => {
                        setEditModalProduct(activeSelectedProduct);
                        setEditModalOpen(true);
                      }}
                      className="px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs transition-all"
                      title="Upload from browser, take camera photo, or choose preset"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>Change Image / Options</span>
                    </button>
                    <button
                      onClick={() => handleOpenDetailModal(activeSelectedProduct)}
                      className="flex-1 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs transition-all"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>Full Dossier</span>
                    </button>
                    <button
                      onClick={() => {
                        openCreateOrderModal([
                          {
                            productId: activeSelectedProduct.id,
                            productName: activeSelectedProduct.name,
                            sku: activeSelectedProduct.sku,
                            quantityRequested: 1,
                            quantityAllocated: 0,
                            quantityPicked: 0,
                            unitPrice: activeSelectedProduct.price,
                            location: activeSelectedProduct.location
                          }
                        ]);
                      }}
                      className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      <span>Order Product</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Barcode Visualizer Box */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                <BarcodeVisualizer
                  value={barcodeVal}
                  sku={selectedProduct.sku}
                  className="w-full sm:w-auto min-w-[240px]"
                />
                <div className="flex sm:flex-col items-center gap-2 w-full sm:w-auto">
                  <button
                    onClick={handleCopyBarcode}
                    className="flex-1 sm:flex-none px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 shadow-2xs"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copied ? 'Copied' : 'Copy Barcode'}</span>
                  </button>
                  <button
                    onClick={() => setPrintModalOpen(true)}
                    className="flex-1 sm:flex-none px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-2xs"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    <span>Print Label</span>
                  </button>
                </div>
              </div>

              {/* Key Specs & Logistics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] text-slate-400 font-bold uppercase">Location</span>
                  <p className="font-bold text-slate-800 mt-0.5">{selectedProduct.location}</p>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] text-slate-400 font-bold uppercase">Weight</span>
                  <p className="font-bold text-slate-800 mt-0.5">{selectedProduct.weightKg ? `${selectedProduct.weightKg} kg` : '0.85 kg'}</p>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] text-slate-400 font-bold uppercase">Daily Demand</span>
                  <p className="font-bold text-slate-800 mt-0.5">{selectedProduct.avgDailyDemand} units/day</p>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] text-slate-400 font-bold uppercase">Available Stock</span>
                  <p className="font-bold text-emerald-600 mt-0.5">{selectedProduct.availableStock} units</p>
                </div>
              </div>

              {/* Technical Specifications Highlights (if available) */}
              {selectedProduct.specifications && (
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase text-slate-600 flex items-center gap-1.5">
                      <ShieldCheck className="h-3.5 w-3.5 text-blue-600" />
                      <span>Technical Specifications</span>
                    </span>
                    <button
                      onClick={() => handleOpenDetailModal(selectedProduct)}
                      className="text-[10px] font-bold text-blue-600 hover:underline"
                    >
                      View All Specs &rarr;
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                    {selectedProduct.specifications.material && (
                      <div>
                        <span className="text-[10px] text-slate-400">Material:</span>
                        <p className="font-semibold text-slate-800">{selectedProduct.specifications.material}</p>
                      </div>
                    )}
                    {selectedProduct.specifications.durabilityRating && (
                      <div>
                        <span className="text-[10px] text-slate-400">Durability / IP:</span>
                        <p className="font-semibold text-slate-800">{selectedProduct.specifications.durabilityRating}</p>
                      </div>
                    )}
                    {selectedProduct.specifications.warranty && (
                      <div>
                        <span className="text-[10px] text-slate-400">Warranty:</span>
                        <p className="font-semibold text-slate-800">{selectedProduct.specifications.warranty}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* AI Ranked Substitutes Matrix */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 font-bold text-slate-800 text-xs uppercase tracking-wider">
                  <Sparkles className="h-4 w-4 text-indigo-600" />
                  <span>AI Ranked Product Substitutes</span>
                </div>
                <span className="text-xs text-indigo-600 font-medium">Auto-Ranked by Fit</span>
              </div>

              <div className="space-y-3">
                {substitutes.map((sub, idx) => (
                  <div
                    key={sub.productId}
                    className={`p-4 rounded-xl border transition-all ${
                      idx === 0
                        ? 'bg-indigo-50/60 border-indigo-300 ring-1 ring-indigo-400/30 shadow-xs'
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs text-slate-900">{sub.name}</span>
                          {idx === 0 && (
                            <span className="text-[10px] font-extrabold px-2 py-0.2 rounded bg-indigo-600 text-white">
                              Top Substitute
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 font-mono mt-0.5">
                          SKU: {sub.sku}
                        </p>
                      </div>

                      <div className="text-right">
                        <span className="text-xs font-black text-indigo-700">{sub.similarity}% Fit</span>
                        <p className="text-[11px] text-emerald-600 font-bold">{sub.stock} in stock</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-slate-200/60 text-[11px] text-slate-600">
                      <div>
                        Price Match: <strong>{sub.priceMatch}%</strong>
                      </div>
                      <div className="text-right font-bold text-indigo-900">
                        Recommendation: {sub.recommendationScore}/100
                      </div>
                    </div>
                    <p className="text-[10px] text-indigo-800/80 font-medium mt-1">
                      {sub.reason}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Print Modal */}
            <PrintLabelModal
              product={selectedProduct}
              isOpen={printModalOpen}
              onClose={() => setPrintModalOpen(false)}
            />
          </div>
        ) : null}
      </div>

      {/* Full Detailed Product Modal Dossier */}
      <ProductDetailModal
        product={detailModalProduct}
        isOpen={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
      />

      {/* Edit Product & Change Image Modal */}
      <EditProductModal
        product={editModalProduct}
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
      />
    </div>
  );
};
