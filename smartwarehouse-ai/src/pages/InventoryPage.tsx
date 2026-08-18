import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Filter,
  Boxes,
  AlertTriangle,
  RotateCcw,
  Plus,
  Minus,
  CheckCircle2,
  X,
  MapPin,
  Sparkles,
  TrendingDown,
  ScanLine,
  Star,
  StarHalf,
  Maximize2,
  FileText,
  Eye,
  Edit3
} from 'lucide-react';
import { useWarehouse } from '../context/WarehouseContext';
import { Product, InventoryStatus } from '../types';
import { ProductDetailModal } from '../components/products/ProductDetailModal';
import { EditProductModal } from '../components/products/EditProductModal';

export const InventoryPage: React.FC = () => {
  const { products, reorderProduct, adjustProductStock, showToast } = useWarehouse();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [adjustingProduct, setAdjustingProduct] = useState<Product | null>(null);
  const [reorderProductTarget, setReorderProductTarget] = useState<Product | null>(null);
  const [reorderQty, setReorderQty] = useState<number>(30);
  const [detailModalOpen, setDetailModalOpen] = useState<boolean>(false);
  const [detailModalProduct, setDetailModalProduct] = useState<Product | null>(null);
  const [editModalOpen, setEditModalOpen] = useState<boolean>(false);
  const [editModalProduct, setEditModalProduct] = useState<Product | null>(null);

  const categories = useMemo(() => {
    const set = new Set(products.map((p) => p.category));
    return ['All', ...Array.from(set)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesSearch =
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.brand && p.brand.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (p.productType && p.productType.toLowerCase().includes(searchQuery.toLowerCase())) ||
        p.location.toLowerCase().includes(searchQuery.toLowerCase());

      if (!matchesSearch) return false;
      if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
      if (selectedStatus !== 'All' && p.status !== selectedStatus) return false;

      return true;
    });
  }, [products, searchQuery, selectedCategory, selectedStatus]);

  const handleOpenDetailModal = (prod: Product) => {
    setDetailModalProduct(prod);
    setDetailModalOpen(true);
  };

  const renderStars = (rating: number = 4.5) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalf = rating % 1 >= 0.4;

    for (let i = 0; i < fullStars; i++) {
      stars.push(<Star key={`full-${i}`} className="h-3 w-3 fill-amber-400 text-amber-400" />);
    }
    if (hasHalf && stars.length < 5) {
      stars.push(<StarHalf key="half" className="h-3 w-3 fill-amber-400 text-amber-400" />);
    }
    while (stars.length < 5) {
      stars.push(<Star key={`empty-${stars.length}`} className="h-3 w-3 text-slate-300" />);
    }
    return stars;
  };

  const getStatusBadge = (st: InventoryStatus) => {
    switch (st) {
      case 'HEALTHY':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300 font-semibold';
      case 'LOW_STOCK':
        return 'bg-blue-100 text-blue-800 border-blue-300 font-bold';
      case 'OUT_OF_STOCK':
        return 'bg-lime-100 text-lime-900 border-lime-300 font-bold';
      case 'DAMAGED':
        return 'bg-red-100 text-red-800 border-red-300 font-bold';
    }
  };

  const handleExecuteReorder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reorderProductTarget) return;
    reorderProduct(reorderProductTarget.id, reorderQty);
    setReorderProductTarget(null);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Inventory & Bin Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Real-time multi-zone stock levels, safety thresholds, and automated replenishment orders.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/scanner')}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs transition-all"
          >
            <ScanLine className="h-4 w-4 text-emerald-400" />
            <span>Scan Barcode</span>
          </button>

          <div className="px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            <span>
              {products.filter((p) => p.status === 'LOW_STOCK' || p.availableStock <= p.minStock).length} SKUs Below Safety Level
            </span>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          {/* Search */}
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search product, SKU, location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none font-medium text-slate-700"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                Category: {c}
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-none font-medium text-slate-700"
          >
            <option value="All">All Statuses</option>
            <option value="HEALTHY">🟢 Healthy Stock (Green)</option>
            <option value="LOW_STOCK">🔵 Low Stock (Blue)</option>
            <option value="OUT_OF_STOCK">🟡 Out of Stock (Yellow-Green)</option>
            <option value="DAMAGED">🔴 Damaged Units (Red)</option>
          </select>
        </div>

        <div className="text-xs text-slate-500">
          Showing <strong className="text-slate-800">{filteredProducts.length}</strong> items
        </div>
      </div>

      {/* Inventory Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200 text-[10px]">
              <tr>
                <th className="px-4 py-3">Product & Visual Identification</th>
                <th className="px-4 py-3">Category & Rating</th>
                <th className="px-4 py-3">Bin Location</th>
                <th className="px-4 py-3 text-center">Available</th>
                <th className="px-4 py-3 text-center">Reserved</th>
                <th className="px-4 py-3 text-center">Damaged</th>
                <th className="px-4 py-3 text-center">Min / Reorder</th>
                <th className="px-4 py-3">Health Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-800">
              {filteredProducts.map((prod) => {
                const isLow = prod.availableStock <= prod.minStock;
                const rating = prod.rating || 4.7;
                const reviewCount = prod.reviewCount || 45;

                return (
                  <tr key={prod.id} className="hover:bg-slate-50/70 transition-colors">
                    {/* Visual Identification, Image Thumbnail, Name & SKU */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div
                          onClick={() => handleOpenDetailModal(prod)}
                          className="h-12 w-12 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden shrink-0 relative group cursor-pointer hover:ring-2 hover:ring-blue-500 transition-all"
                          title="Click to view full product dossier & 360 photos"
                        >
                          <img
                            src={prod.imageUrl || 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=200&auto=format&fit=crop&q=60'}
                            alt={prod.name}
                            className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-300"
                            referrerPolicy="no-referrer"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=200&auto=format&fit=crop&q=60';
                            }}
                          />
                          <div className="absolute inset-0 bg-slate-900/30 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                            <Maximize2 className="h-3.5 w-3.5 text-white" />
                          </div>
                        </div>

                        <div>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleOpenDetailModal(prod)}
                              className="font-bold text-slate-900 hover:text-blue-600 text-left transition-colors line-clamp-1"
                            >
                              {prod.name}
                            </button>
                            {prod.brand && (
                              <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-slate-100 text-slate-700">
                                {prod.brand}
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                            ID: {prod.id} • SKU: {prod.sku}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Category & Rating */}
                    <td className="px-4 py-3">
                      <div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-800 uppercase tracking-wide">
                          {prod.productType || prod.category}
                        </span>
                        <div className="flex items-center gap-1 mt-1">
                          <div className="flex items-center">{renderStars(rating)}</div>
                          <span className="text-[10px] font-bold text-slate-700">{rating.toFixed(1)}</span>
                          <span className="text-[10px] text-slate-400">({reviewCount})</span>
                        </div>
                      </div>
                    </td>

                    {/* Location */}
                    <td className="px-4 py-3 font-medium text-slate-700">
                      <div className="flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                        <span>{prod.location}</span>
                      </div>
                      <span className="text-[10px] text-slate-400">{prod.zone}</span>
                    </td>

                    {/* Available Stock */}
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`text-sm font-bold ${
                          prod.availableStock === 0
                            ? 'text-red-600'
                            : isLow
                            ? 'text-amber-700'
                            : 'text-emerald-700'
                        }`}
                      >
                        {prod.availableStock}
                      </span>
                    </td>

                    {/* Reserved */}
                    <td className="px-4 py-3 text-center font-medium text-slate-600">{prod.reservedStock}</td>

                    {/* Damaged */}
                    <td className="px-4 py-3 text-center">
                      <span className={`font-semibold ${prod.damagedStock > 0 ? 'text-red-600' : 'text-slate-400'}`}>
                        {prod.damagedStock}
                      </span>
                    </td>

                    {/* Min / Reorder */}
                    <td className="px-4 py-3 text-center text-[11px] text-slate-500">
                      {prod.minStock} / <strong className="text-slate-800">{prod.reorderLevel}</strong>
                    </td>

                    {/* Health Status */}
                    <td className="px-4 py-3">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full border font-semibold ${getStatusBadge(prod.status)}`}>
                        {prod.status.replace(/_/g, ' ')}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditModalProduct(prod);
                            setEditModalOpen(true);
                          }}
                          className="px-2 py-1 rounded-md bg-blue-50 hover:bg-blue-100 text-blue-700 text-[11px] font-bold flex items-center gap-1 transition-colors"
                          title="Change product image from browser or camera & edit key options"
                        >
                          <Edit3 className="h-3 w-3" />
                          <span>Edit</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleOpenDetailModal(prod)}
                          className="px-2 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold flex items-center gap-1 transition-colors"
                          title="View complete specifications and 360 degree photos"
                        >
                          <Eye className="h-3 w-3 text-slate-600" />
                          <span>Dossier</span>
                        </button>

                        {isLow && (
                          <button
                            onClick={() => {
                              setReorderProductTarget(prod);
                              setReorderQty(prod.recommendedReorderQty || 30);
                            }}
                            className="px-2.5 py-1 rounded-md bg-amber-500 hover:bg-amber-600 text-white font-semibold text-[11px] flex items-center gap-1 shadow-2xs transition-colors"
                          >
                            <RotateCcw className="h-3 w-3" />
                            <span>Reorder</span>
                          </button>
                        )}

                        <button
                          onClick={() => setAdjustingProduct(prod)}
                          className="px-2 py-1 rounded-md border border-slate-200 hover:bg-slate-100 text-slate-600 text-[11px] font-medium transition-colors"
                        >
                          Adjust
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Stock Adjustment Modal */}
      {adjustingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Adjust Physical Stock</h3>
                <p className="text-xs text-slate-500">{adjustingProduct.name}</p>
              </div>
              <button
                onClick={() => setAdjustingProduct(null)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl space-y-1 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Current Available:</span>
                <strong className="text-slate-900">{adjustingProduct.availableStock} units</strong>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Damaged Count:</span>
                <strong className="text-red-600">{adjustingProduct.damagedStock} units</strong>
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-bold text-slate-700 uppercase tracking-wide">Quick Available Adjustments</p>
              <div className="grid grid-cols-4 gap-2">
                <button
                  onClick={() => adjustProductStock(adjustingProduct.id, -5)}
                  className="py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-xs font-bold text-red-600"
                >
                  -5
                </button>
                <button
                  onClick={() => adjustProductStock(adjustingProduct.id, -1)}
                  className="py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-xs font-bold text-red-600"
                >
                  -1
                </button>
                <button
                  onClick={() => adjustProductStock(adjustingProduct.id, 1)}
                  className="py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-xs font-bold text-emerald-600"
                >
                  +1
                </button>
                <button
                  onClick={() => adjustProductStock(adjustingProduct.id, 5)}
                  className="py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-xs font-bold text-emerald-600"
                >
                  +5
                </button>
              </div>

              <p className="text-xs font-bold text-slate-700 uppercase tracking-wide pt-2">Flag Damaged Unit</p>
              <button
                onClick={() => {
                  adjustProductStock(adjustingProduct.id, -1, 1);
                  setAdjustingProduct(null);
                }}
                className="w-full py-2 rounded-lg bg-orange-50 border border-orange-200 text-orange-800 hover:bg-orange-100 text-xs font-bold transition-colors"
              >
                Mark 1 Unit as Damaged (Move to Scrap)
              </button>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setAdjustingProduct(null)}
                className="px-4 py-1.5 rounded-lg bg-slate-800 text-white text-xs font-semibold"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reorder Modal */}
      {reorderProductTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Execute Replenishment PO</h3>
                <p className="text-xs text-slate-500">{reorderProductTarget.name}</p>
              </div>
              <button
                onClick={() => setReorderProductTarget(null)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleExecuteReorder} className="space-y-3 text-xs">
              <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-xl space-y-1 text-indigo-950">
                <p>
                  Current Stock: <strong>{reorderProductTarget.availableStock}</strong> (Min: {reorderProductTarget.minStock})
                </p>
                <p>
                  Estimated Velocity: <strong>{reorderProductTarget.avgDailyDemand} units/day</strong>
                </p>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider text-[11px] mb-1">
                  Reorder Quantity (Units)
                </label>
                <input
                  type="number"
                  min="1"
                  max="1000"
                  value={reorderQty}
                  onChange={(e) => setReorderQty(parseInt(e.target.value) || 1)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReorderProductTarget(null)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs"
                >
                  Submit PO ({reorderQty} units)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Full Product Specifications & 360 Gallery Dossier Modal */}
      <ProductDetailModal
        product={detailModalProduct}
        isOpen={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
      />

      {/* Edit Product Modal */}
      <EditProductModal
        product={editModalProduct}
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
      />
    </div>
  );
};
