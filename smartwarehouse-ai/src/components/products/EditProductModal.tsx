import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Upload,
  Camera,
  Image as ImageIcon,
  Check,
  Sparkles,
  RefreshCw,
  Trash2,
  Plus,
  Tag,
  DollarSign,
  Boxes,
  MapPin,
  ShieldCheck,
  Thermometer,
  Layers,
  Sliders,
  Eye,
  AlertCircle,
  Video,
  VideoOff,
  Palette,
  FileText
} from 'lucide-react';
import { Product, InventoryStatus } from '../../types';
import { useWarehouse } from '../../context/WarehouseContext';

interface EditProductModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onSaved?: (updatedProduct: Product) => void;
}

// Preset verified catalog images for quick selection & Nike running shoe variations
const CURATED_IMAGE_PRESETS = [
  {
    category: 'Footwear & Apparel',
    label: 'Nike Pegasus - Triple Black (Size 10)',
    url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop&q=80',
    color: 'Triple Black',
    brand: 'Nike Athletics'
  },
  {
    category: 'Footwear & Apparel',
    label: 'Nike Pegasus - Wolf Grey / Pure Platinum',
    url: 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=600&auto=format&fit=crop&q=80',
    color: 'Wolf Grey',
    brand: 'Nike Athletics'
  },
  {
    category: 'Footwear & Apparel',
    label: 'Nike Zoom Athletic - Crimson Red',
    url: 'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=600&auto=format&fit=crop&q=80',
    color: 'Solar Crimson',
    brand: 'Nike Athletics'
  },
  {
    category: 'Footwear & Apparel',
    label: 'Nike Air Racer - Electric Volt / Neon',
    url: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=600&auto=format&fit=crop&q=80',
    color: 'Electric Volt',
    brand: 'Nike Athletics'
  },
  {
    category: 'Footwear & Apparel',
    label: 'Nike Sport Runner - Ocean Blue / White',
    url: 'https://images.unsplash.com/photo-1515955656352-a1fa3ffcd111?w=600&auto=format&fit=crop&q=80',
    color: 'Ocean Blue',
    brand: 'Nike Athletics'
  },
  {
    category: 'Electronics & Tools',
    label: 'Zebra DS3678 Industrial 2D Imager',
    url: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=600&auto=format&fit=crop&q=80',
    color: 'Matte Industrial Green',
    brand: 'Zebra ProTech'
  },
  {
    category: 'Electronics & Tools',
    label: 'Honeywell Handheld Cordless Scanner',
    url: 'https://images.unsplash.com/photo-1550009158-9ebf69173e03?w=600&auto=format&fit=crop&q=80',
    color: 'Charcoal Black',
    brand: 'Honeywell Pro'
  },
  {
    category: 'Safety & PPE',
    label: 'Industrial High-Visibility Vest (Orange)',
    url: 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?w=600&auto=format&fit=crop&q=80',
    color: 'Fluorescent Orange',
    brand: 'SafeGuard PPE'
  },
  {
    category: 'Packaging & Shipping',
    label: 'Thermal 4x6 Barcode Shipping Labels',
    url: 'https://images.unsplash.com/photo-1586528116493-a029325540fa?w=600&auto=format&fit=crop&q=80',
    color: 'White',
    brand: 'PackMaster Pro'
  },
  {
    category: 'Packaging & Shipping',
    label: 'Heavy-Duty Corrugated Double Wall Box',
    url: 'https://images.unsplash.com/photo-1530587191325-3db32d826c18?w=600&auto=format&fit=crop&q=80',
    color: 'Kraft Brown',
    brand: 'KraftPak Industries'
  }
];

export const EditProductModal: React.FC<EditProductModalProps> = ({
  product,
  isOpen,
  onClose,
  onSaved
}) => {
  const { updateProduct, showToast } = useWarehouse();

  const [activeTab, setActiveTab] = useState<'image' | 'options' | 'logistics' | 'specs'>('image');
  const [imageSourceMode, setImageSourceMode] = useState<'upload' | 'camera' | 'url' | 'presets'>('upload');

  // Form State
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [modelNumber, setModelNumber] = useState('');
  const [category, setCategory] = useState('');
  const [productType, setProductType] = useState('');
  const [sku, setSku] = useState('');
  const [barcode, setBarcode] = useState('');
  const [price, setPrice] = useState<number>(0);
  const [description, setDescription] = useState('');
  
  // Image State
  const [imageUrl, setImageUrl] = useState('');
  const [additionalImages, setAdditionalImages] = useState<string[]>([]);
  const [newAdditionalUrl, setNewAdditionalUrl] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);

  // Key Options State
  const [colorVariant, setColorVariant] = useState('');
  const [sizeOption, setSizeOption] = useState('');
  const [material, setMaterial] = useState('');
  const [storageCondition, setStorageCondition] = useState('');
  const [handlingInstructions, setHandlingInstructions] = useState<string[]>([]);
  const [newHandlingRule, setNewHandlingRule] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState('');

  // Logistics & Stock State
  const [availableStock, setAvailableStock] = useState<number>(0);
  const [minStock, setMinStock] = useState<number>(0);
  const [reorderLevel, setReorderLevel] = useState<number>(0);
  const [recommendedReorderQty, setRecommendedReorderQty] = useState<number>(0);
  const [location, setLocation] = useState('');
  const [zone, setZone] = useState<'Zone A' | 'Zone B' | 'Zone C' | 'Zone D'>('Zone A');
  const [weightKg, setWeightKg] = useState<number>(0.5);
  const [warranty, setWarranty] = useState('');

  // Camera Capture State
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Sync state whenever product changes or modal opens
  useEffect(() => {
    if (product && isOpen) {
      setName(product.name || '');
      setBrand(product.brand || '');
      setModelNumber(product.modelNumber || '');
      setCategory(product.category || 'Footwear & Apparel');
      setProductType(product.productType || '');
      setSku(product.sku || '');
      setBarcode(product.barcode || `8901030894${product.id.replace(/\D/g, '').padStart(3, '0')}`);
      setPrice(product.price || 0);
      setDescription(product.description || '');
      
      const primaryImg = product.image || product.imageUrl || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop&q=80';
      setImageUrl(primaryImg);
      setAdditionalImages(product.additionalImages ? [...product.additionalImages] : []);

      setColorVariant(product.specifications?.color || '');
      setMaterial(product.specifications?.material || '');
      setWarranty(product.specifications?.warranty || '1-Year Standard Quality Guarantee');
      setStorageCondition(product.storageCondition || '');
      
      // Check for size in tags or name
      const sizeTag = (product.tags || []).find((t) => t.toLowerCase().includes('size')) || 'Size 10';
      setSizeOption(sizeTag.replace(/size\s*/i, ''));

      if (Array.isArray(product.handlingInstructions)) {
        setHandlingInstructions([...product.handlingInstructions]);
      } else if (typeof product.handlingInstructions === 'string' && product.handlingInstructions) {
        setHandlingInstructions([product.handlingInstructions]);
      } else {
        setHandlingInstructions(['Handle with care', 'Keep in dry room']);
      }

      setTags(product.tags ? [...product.tags] : ['Warehouse', 'Bestseller']);
      setAvailableStock(product.availableStock || 0);
      setMinStock(product.minStock || 5);
      setReorderLevel(product.reorderLevel || 10);
      setRecommendedReorderQty(product.recommendedReorderQty || 20);
      setLocation(product.location || 'Zone B - Shelf B-12');
      setZone(product.zone || 'Zone B');
      setWeightKg(product.weightKg || 0.65);
    }
  }, [product, isOpen]);

  // Clean up camera stream when modal closes
  useEffect(() => {
    if (!isOpen) {
      stopCamera();
    }
  }, [isOpen]);

  const startCamera = async () => {
    setCameraError(null);
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }
        setIsCameraActive(true);
      } else {
        setCameraError('Camera access not supported in this browser environment.');
      }
    } catch (err: any) {
      console.error('Camera access error:', err);
      setCameraError(err.message || 'Unable to access camera. Please check permissions or upload a file.');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
        setImageUrl(dataUrl);
        stopCamera();
        showToast('Photo captured from browser camera and set as primary image!');
      }
    }
  };

  const handleFileUpload = (file: File) => {
    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file (JPEG, PNG, WebP).');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setImageUrl(e.target.result as string);
        showToast(`Image "${file.name}" uploaded successfully from browser.`);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleAddAdditionalImage = () => {
    if (!newAdditionalUrl.trim()) return;
    setAdditionalImages((prev) => [...prev, newAdditionalUrl.trim()]);
    setNewAdditionalUrl('');
  };

  const handleRemoveAdditionalImage = (index: number) => {
    setAdditionalImages((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleAddTag = () => {
    if (!newTag.trim()) return;
    const clean = newTag.trim().replace(/^#/, '');
    if (!tags.includes(clean)) {
      setTags((prev) => [...prev, clean]);
    }
    setNewTag('');
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags((prev) => prev.filter((t) => t !== tagToRemove));
  };

  const handleAddHandlingRule = () => {
    if (!newHandlingRule.trim()) return;
    setHandlingInstructions((prev) => [...prev, newHandlingRule.trim()]);
    setNewHandlingRule('');
  };

  const handleRemoveHandlingRule = (index: number) => {
    setHandlingInstructions((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSave = () => {
    if (!product) return;

    const updatedProductData: Partial<Product> = {
      name,
      brand,
      modelNumber,
      category,
      productType,
      sku,
      barcode,
      price: Number(price),
      description,
      image: imageUrl,
      imageUrl: imageUrl,
      additionalImages,
      availableStock: Number(availableStock),
      minStock: Number(minStock),
      reorderLevel: Number(reorderLevel),
      recommendedReorderQty: Number(recommendedReorderQty),
      location,
      zone,
      weightKg: Number(weightKg),
      storageCondition,
      handlingInstructions: handlingInstructions.length > 0 ? handlingInstructions.join('. ') : undefined,
      tags,
      specifications: {
        ...(product.specifications || {}),
        material,
        color: colorVariant,
        warranty
      }
    };

    updateProduct(product.id, updatedProductData);

    const fullUpdatedProduct: Product = {
      ...product,
      ...updatedProductData,
      image: imageUrl,
      imageUrl: imageUrl
    };

    if (onSaved) {
      onSaved(fullUpdatedProduct);
    }

    stopCamera();
    onClose();
  };

  if (!isOpen || !product) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/75 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-blue-600/30 border border-blue-400/30 flex items-center justify-center text-blue-400">
              <Sliders className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-bold">
                  {product.sku}
                </span>
                <span className="text-[11px] font-bold text-blue-400 uppercase tracking-wider">
                  Product Editor & Image Uploader
                </span>
              </div>
              <h2 className="text-base font-bold text-white leading-tight mt-0.5 truncate max-w-md sm:max-w-xl">
                Edit {product.name}
              </h2>
            </div>
          </div>

          <button
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="px-6 border-b border-slate-200 bg-slate-50/70 flex items-center gap-2 overflow-x-auto">
          <button
            onClick={() => {
              stopCamera();
              setActiveTab('image');
            }}
            className={`py-3 px-3 text-xs font-bold border-b-2 flex items-center gap-1.5 transition-all whitespace-nowrap ${
              activeTab === 'image'
                ? 'border-blue-600 text-blue-600 bg-white shadow-2xs rounded-t-lg'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <ImageIcon className="h-4 w-4" />
            <span>Product Image & Browser Upload</span>
          </button>

          <button
            onClick={() => {
              stopCamera();
              setActiveTab('options');
            }}
            className={`py-3 px-3 text-xs font-bold border-b-2 flex items-center gap-1.5 transition-all whitespace-nowrap ${
              activeTab === 'options'
                ? 'border-blue-600 text-blue-600 bg-white shadow-2xs rounded-t-lg'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Palette className="h-4 w-4" />
            <span>Key Options, Color & Size</span>
          </button>

          <button
            onClick={() => {
              stopCamera();
              setActiveTab('logistics');
            }}
            className={`py-3 px-3 text-xs font-bold border-b-2 flex items-center gap-1.5 transition-all whitespace-nowrap ${
              activeTab === 'logistics'
                ? 'border-blue-600 text-blue-600 bg-white shadow-2xs rounded-t-lg'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Boxes className="h-4 w-4" />
            <span>Warehouse Logistics & Stock</span>
          </button>

          <button
            onClick={() => {
              stopCamera();
              setActiveTab('specs');
            }}
            className={`py-3 px-3 text-xs font-bold border-b-2 flex items-center gap-1.5 transition-all whitespace-nowrap ${
              activeTab === 'specs'
                ? 'border-blue-600 text-blue-600 bg-white shadow-2xs rounded-t-lg'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileText className="h-4 w-4" />
            <span>Technical Specs & Handling</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* TAB 1: PRODUCT IMAGE & BROWSER UPLOAD */}
          {activeTab === 'image' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                {/* Image Preview Card (5 cols) */}
                <div className="md:col-span-5 space-y-3">
                  <div className="text-xs font-bold uppercase text-slate-500 tracking-wider flex items-center gap-1.5">
                    <Eye className="h-3.5 w-3.5 text-blue-600" />
                    <span>Live Image Preview</span>
                  </div>

                  <div className="relative rounded-2xl bg-slate-100 border border-slate-200 overflow-hidden aspect-4/3 flex items-center justify-center group shadow-xs">
                    <img
                      src={imageUrl || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop&q=80'}
                      alt="Product Preview"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop&q=80';
                      }}
                    />
                    <span className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-slate-900/85 text-white text-[10px] font-bold">
                      Primary Active Photo
                    </span>
                  </div>

                  {/* Multi-angle additional images strip */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[11px] font-bold text-slate-700">Multi-Angle Auxiliary Images ({additionalImages.length})</span>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      {additionalImages.map((img, idx) => (
                        <div key={idx} className="relative h-14 w-14 rounded-xl border border-slate-200 overflow-hidden group">
                          <img src={img} alt={`angle ${idx}`} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                          <button
                            type="button"
                            onClick={() => handleRemoveAdditionalImage(idx)}
                            className="absolute top-1 right-1 p-0.5 rounded bg-red-600 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                            title="Remove photo"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center gap-2 mt-2">
                      <input
                        type="text"
                        placeholder="Add auxiliary photo URL..."
                        value={newAdditionalUrl}
                        onChange={(e) => setNewAdditionalUrl(e.target.value)}
                        className="flex-1 px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleAddAdditionalImage}
                        className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add Angle</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Upload Method Chooser & Controls (7 cols) */}
                <div className="md:col-span-7 space-y-4">
                  {/* Mode Buttons */}
                  <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl">
                    <button
                      type="button"
                      onClick={() => {
                        stopCamera();
                        setImageSourceMode('upload');
                      }}
                      className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                        imageSourceMode === 'upload' ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Upload className="h-3.5 w-3.5" />
                      <span>Upload from Device</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setImageSourceMode('camera');
                        startCamera();
                      }}
                      className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                        imageSourceMode === 'camera' ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Camera className="h-3.5 w-3.5" />
                      <span>Take Photo (Camera)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        stopCamera();
                        setImageSourceMode('presets');
                      }}
                      className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                        imageSourceMode === 'presets' ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Nike / Presets</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        stopCamera();
                        setImageSourceMode('url');
                      }}
                      className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                        imageSourceMode === 'url' ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <ImageIcon className="h-3.5 w-3.5" />
                      <span>Image URL</span>
                    </button>
                  </div>

                  {/* 1. UPLOAD FROM BROWSER / DEVICE */}
                  {imageSourceMode === 'upload' && (
                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragOver(true);
                      }}
                      onDragLeave={() => setIsDragOver(false)}
                      onDrop={handleDrop}
                      onClick={() => fileInputRef.current?.click()}
                      className={`p-8 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
                        isDragOver
                          ? 'border-blue-500 bg-blue-50/70 scale-[1.01]'
                          : 'border-slate-300 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-400'
                      }`}
                    >
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            handleFileUpload(e.target.files[0]);
                          }
                        }}
                        accept="image/*"
                        className="hidden"
                      />

                      <div className="h-12 w-12 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 mb-3 shadow-xs">
                        <Upload className="h-6 w-6" />
                      </div>

                      <h4 className="text-sm font-bold text-slate-800">
                        Click to browse or Drag & Drop product image
                      </h4>
                      <p className="text-xs text-slate-500 mt-1 max-w-sm">
                        Supports high-resolution PNG, JPG, JPEG, and WebP formats. Image is loaded directly from your browser.
                      </p>

                      <button
                        type="button"
                        className="mt-4 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs transition-colors"
                      >
                        Choose File from Computer
                      </button>
                    </div>
                  )}

                  {/* 2. CAMERA CAPTURE */}
                  {imageSourceMode === 'camera' && (
                    <div className="p-4 rounded-2xl bg-slate-900 text-white space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Video className="h-4 w-4 text-emerald-400" />
                          <span className="text-xs font-bold">Live Browser Camera Feed</span>
                        </div>
                        {isCameraActive && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                            Streaming
                          </span>
                        )}
                      </div>

                      {cameraError ? (
                        <div className="p-4 rounded-xl bg-red-950/60 border border-red-800 text-red-200 text-xs space-y-2">
                          <div className="flex items-center gap-1.5 font-bold">
                            <AlertCircle className="h-4 w-4 text-red-400" />
                            <span>Camera Access Notice</span>
                          </div>
                          <p>{cameraError}</p>
                          <button
                            type="button"
                            onClick={startCamera}
                            className="px-3 py-1.5 rounded-lg bg-red-900 hover:bg-red-800 text-white text-xs font-bold"
                          >
                            Retry Camera Access
                          </button>
                        </div>
                      ) : (
                        <div className="relative rounded-xl overflow-hidden bg-black aspect-video flex items-center justify-center">
                          <video
                            ref={videoRef}
                            autoPlay
                            playsInline
                            muted
                            className="w-full h-full object-cover"
                          />
                          <canvas ref={canvasRef} className="hidden" />

                          {!isCameraActive && (
                            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/90 text-slate-400 text-xs space-y-2">
                              <VideoOff className="h-8 w-8 text-slate-500" />
                              <p>Camera is currently stopped</p>
                              <button
                                type="button"
                                onClick={startCamera}
                                className="px-3 py-1.5 rounded-lg bg-blue-600 text-white font-bold text-xs"
                              >
                                Start Camera
                              </button>
                            </div>
                          )}
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-1">
                        <button
                          type="button"
                          onClick={isCameraActive ? stopCamera : startCamera}
                          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold"
                        >
                          {isCameraActive ? 'Stop Stream' : 'Restart Stream'}
                        </button>

                        <button
                          type="button"
                          disabled={!isCameraActive}
                          onClick={capturePhoto}
                          className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
                        >
                          <Camera className="h-4 w-4" />
                          <span>Capture Photo Now</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* 3. NIKE / CURATED PRESETS */}
                  {imageSourceMode === 'presets' && (
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-700">Select Verified Product Preset</span>
                        <span className="text-[10px] text-blue-600 font-bold">1-Click Apply</span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-[300px] overflow-y-auto pr-1">
                        {CURATED_IMAGE_PRESETS.map((preset, idx) => {
                          const isSelected = imageUrl === preset.url;
                          return (
                            <div
                              key={idx}
                              onClick={() => {
                                setImageUrl(preset.url);
                                if (preset.color) setColorVariant(preset.color);
                                if (preset.brand && !brand) setBrand(preset.brand);
                                showToast(`Applied preset: ${preset.label}`);
                              }}
                              className={`p-2 rounded-xl border cursor-pointer transition-all flex flex-col gap-1.5 ${
                                isSelected
                                  ? 'border-blue-600 bg-blue-50 ring-2 ring-blue-500/20'
                                  : 'border-slate-200 bg-white hover:border-slate-300'
                              }`}
                            >
                              <div className="h-20 rounded-lg overflow-hidden bg-slate-100 relative">
                                <img
                                  src={preset.url}
                                  alt={preset.label}
                                  className="h-full w-full object-cover"
                                  referrerPolicy="no-referrer"
                                />
                                {isSelected && (
                                  <div className="absolute top-1 right-1 h-5 w-5 rounded-full bg-blue-600 text-white flex items-center justify-center">
                                    <Check className="h-3 w-3" />
                                  </div>
                                )}
                              </div>
                              <div>
                                <p className="text-[11px] font-bold text-slate-900 line-clamp-1">{preset.label}</p>
                                <span className="text-[9px] text-slate-500">{preset.category}</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* 4. DIRECT URL */}
                  {imageSourceMode === 'url' && (
                    <div className="space-y-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
                      <label className="block text-xs font-bold text-slate-700">
                        Direct Image Web URL (HTTPS)
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="url"
                          placeholder="https://example.com/images/nike-running-shoes.jpg"
                          value={imageUrl}
                          onChange={(e) => setImageUrl(e.target.value)}
                          className="flex-1 px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => showToast('Image URL updated')}
                          className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
                        >
                          Verify
                        </button>
                      </div>
                      <p className="text-[11px] text-slate-500">
                        Paste any publicly accessible URL for product packaging, catalog photography, or manufacturer CDN asset.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: KEY OPTIONS & ATTRIBUTES */}
          {activeTab === 'options' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Product Name */}
                <div className="sm:col-span-2 space-y-1">
                  <label className="block text-xs font-bold text-slate-700">Product Display Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Nike Air Zoom Running Shoes - Black (Size 10)"
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                {/* Brand */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700">Manufacturer / Brand</label>
                  <input
                    type="text"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    placeholder="e.g. Nike Athletics"
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                {/* Model Number */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700">Model / Edition Number</label>
                  <input
                    type="text"
                    value={modelNumber}
                    onChange={(e) => setModelNumber(e.target.value)}
                    placeholder="e.g. Pegasus 40 Pro"
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                {/* Color Variant Option */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700 flex items-center justify-between">
                    <span>Key Option: Color / Colorway</span>
                    <span className="text-[10px] text-slate-400 font-normal">e.g. Triple Black, Wolf Grey</span>
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={colorVariant}
                      onChange={(e) => setColorVariant(e.target.value)}
                      placeholder="e.g. Triple Black / Reflective Swoosh"
                      className="flex-1 px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                    {/* Quick color pills */}
                    <div className="flex items-center gap-1">
                      {['Black', 'Grey', 'Crimson', 'Blue', 'White'].map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setColorVariant(c)}
                          className="px-2 py-1 rounded-lg border border-slate-200 text-[10px] font-bold text-slate-600 hover:bg-slate-100"
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Size / Sizing Variant */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700 flex items-center justify-between">
                    <span>Key Option: Size / Form Factor</span>
                    <span className="text-[10px] text-slate-400 font-normal">e.g. 10, 9.5, 11, XL</span>
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={sizeOption}
                      onChange={(e) => setSizeOption(e.target.value)}
                      placeholder="e.g. US 10 / Men"
                      className="flex-1 px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                    <div className="flex items-center gap-1">
                      {['9', '9.5', '10', '10.5', '11'].map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setSizeOption(sz)}
                          className="px-2 py-1 rounded-lg border border-slate-200 text-[10px] font-bold text-slate-600 hover:bg-slate-100"
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Category */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700">Warehouse Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  >
                    <option value="Footwear & Apparel">Footwear & Apparel</option>
                    <option value="Electronics & Tools">Electronics & Tools</option>
                    <option value="Safety & PPE">Safety & PPE</option>
                    <option value="Packaging & Shipping">Packaging & Shipping</option>
                    <option value="Industrial Hardware">Industrial Hardware</option>
                  </select>
                </div>

                {/* Product Type */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700">Detailed Subtype / Classification</label>
                  <input
                    type="text"
                    value={productType}
                    onChange={(e) => setProductType(e.target.value)}
                    placeholder="e.g. Performance Running Footwear / Athletic Gear"
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-700">Product Specification Description</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Detailed description of materials, ergonomics, and application..."
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              {/* Tags Editor */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">Search & Identification Tags</label>
                <div className="flex flex-wrap items-center gap-1.5 p-2 rounded-xl bg-slate-50 border border-slate-200">
                  {tags.map((t) => (
                    <span
                      key={t}
                      className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700 text-xs font-medium flex items-center gap-1"
                    >
                      <span>#{t}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveTag(t)}
                        className="text-slate-400 hover:text-red-600"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                  <div className="flex items-center gap-1">
                    <input
                      type="text"
                      placeholder="Add tag..."
                      value={newTag}
                      onChange={(e) => setNewTag(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddTag();
                        }
                      }}
                      className="px-2 py-0.5 text-xs bg-transparent focus:outline-none w-24"
                    />
                    <button
                      type="button"
                      onClick={handleAddTag}
                      className="p-1 rounded bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: WAREHOUSE LOGISTICS & STOCK */}
          {activeTab === 'logistics' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* SKU */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700">SKU Code</label>
                  <input
                    type="text"
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    placeholder="e.g. SHOE-NK-ZM-BLK-10"
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 font-mono"
                  />
                </div>

                {/* Barcode */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700">EAN/UPC Barcode (13 digits)</label>
                  <input
                    type="text"
                    value={barcode}
                    onChange={(e) => setBarcode(e.target.value)}
                    placeholder="e.g. 8901030894104"
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 font-mono"
                  />
                </div>

                {/* Unit Price */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700">Unit Price ($ USD)</label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={price}
                      onChange={(e) => setPrice(parseFloat(e.target.value) || 0)}
                      className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                {/* Available Stock */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700">Available Stock (Units)</label>
                  <input
                    type="number"
                    min="0"
                    value={availableStock}
                    onChange={(e) => setAvailableStock(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 font-bold text-slate-900"
                  />
                </div>

                {/* Minimum Threshold */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700">Min Safety Stock Threshold</label>
                  <input
                    type="number"
                    min="0"
                    value={minStock}
                    onChange={(e) => setMinStock(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Reorder Level */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700">Reorder Point Trigger</label>
                  <input
                    type="number"
                    min="0"
                    value={reorderLevel}
                    onChange={(e) => setReorderLevel(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Bin Location */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700">Shelf Bin Location</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-blue-600" />
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g. Zone B - Shelf B-12"
                      className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                {/* Zone */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700">Warehouse Zone</label>
                  <select
                    value={zone}
                    onChange={(e) => setZone(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Zone A">Zone A (Electronics & Imagers)</option>
                    <option value="Zone B">Zone B (Footwear & High-Velocity Apparel)</option>
                    <option value="Zone C">Zone C (Safety & PPE)</option>
                    <option value="Zone D">Zone D (Packaging & Consumables)</option>
                  </select>
                </div>

                {/* Weight */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700">Unit Weight (kg)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={weightKg}
                    onChange={(e) => setWeightKg(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: TECHNICAL SPECS & HANDLING */}
          {activeTab === 'specs' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Material */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700">Material Composition</label>
                  <input
                    type="text"
                    value={material}
                    onChange={(e) => setMaterial(e.target.value)}
                    placeholder="e.g. Engineered Mesh Upper, React Foam, Carbon Rubber"
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Warranty */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700">Quality Warranty / Guarantee</label>
                  <input
                    type="text"
                    value={warranty}
                    onChange={(e) => setWarranty(e.target.value)}
                    placeholder="e.g. 1-Year Commercial Warranty"
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Storage Condition */}
                <div className="sm:col-span-2 space-y-1">
                  <label className="block text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Thermometer className="h-3.5 w-3.5 text-blue-600" />
                    <span>Environmental Storage Condition</span>
                  </label>
                  <input
                    type="text"
                    value={storageCondition}
                    onChange={(e) => setStorageCondition(e.target.value)}
                    placeholder="e.g. Climate-controlled dry shelving rack (15°C - 25°C)"
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Handling Instructions List */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Warehouse Picker & Packer Handling Protocols</span>
                </label>

                <div className="space-y-2">
                  {handlingInstructions.map((rule, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
                    >
                      <span className="font-semibold">{rule}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveHandlingRule(idx)}
                        className="text-slate-400 hover:text-red-600 p-1"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="text"
                    placeholder="Add handling rule (e.g. Handle carton upright, do not stack over 5 tiers)..."
                    value={newHandlingRule}
                    onChange={(e) => setNewHandlingRule(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddHandlingRule();
                      }
                    }}
                    className="flex-1 px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddHandlingRule}
                    className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Rule</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Sparkles className="h-3.5 w-3.5 text-blue-600" />
            <span>Changes immediately sync to Scanner, Inventory, Picking & Orders.</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                stopCamera();
                onClose();
              }}
              className="px-4 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
            >
              <Check className="h-4 w-4" />
              <span>Save & Update Product</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
