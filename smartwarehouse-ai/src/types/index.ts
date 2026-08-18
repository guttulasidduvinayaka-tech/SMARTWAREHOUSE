export type OrderPriority = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

export type OrderStatus =
  | 'CREATED'
  | 'PRIORITIZED'
  | 'ALLOCATED'
  | 'PARTIALLY_ALLOCATED'
  | 'PICKING'
  | 'PACKING'
  | 'QUALITY_CHECK'
  | 'READY_FOR_DISPATCH'
  | 'DISPATCHED'
  | 'IN_TRANSIT'
  | 'DELIVERED'
  | 'EXCEPTION'
  | 'BACKORDERED';

export type InventoryStatus = 'HEALTHY' | 'LOW_STOCK' | 'OUT_OF_STOCK' | 'DAMAGED';

export type ExceptionType =
  | 'Missing Item'
  | 'Damaged Item'
  | 'Stock Shortage'
  | 'Wrong Product'
  | 'Wrong Quantity'
  | 'Picking Delay'
  | 'Packing Delay'
  | 'Quality Failure'
  | 'Dispatch Delay';

export type ExceptionStatus = 'OPEN' | 'IN_REVIEW' | 'RESOLVED' | 'ESCALATED';

export type PackageType = 'Small Box' | 'Medium Box' | 'Heavy Duty Box' | 'Poly Mailer' | 'Pallet / Crate';

export interface SimilarProduct {
  productId: string;
  name: string;
  sku: string;
  similarity: number; // percentage e.g. 92
  stock: number;
  priceMatch: number; // percentage e.g. 95
  recommendationScore: number; // 0 - 100
  reason: string;
}

export interface ProductReview {
  id: string;
  author: string;
  role: string;
  rating: number; // 1-5
  date: string;
  comment: string;
  verifiedPurchase: boolean;
}

export interface ProductSpecifications {
  material?: string;
  dimensions?: { length: number; width: number; height: number; unit?: string };
  weight?: { value: number; unit?: string };
  color?: string;
  warranty?: string;
  powerSource?: string;
  operatingTemp?: string;
  certifications?: string[];
  shelfLife?: string;
  hazardClass?: string;
  countryOfOrigin?: string;
  ipRating?: string;
  packageQuantity?: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  productType?: string; // Specific subtype e.g. "Industrial Barcode Scanners", "Running Shoes"
  brand?: string;
  modelNumber?: string;
  sku: string;
  barcode?: string;
  price: number;
  rating?: number; // 1.0 - 5.0
  reviewCount?: number;
  ratingBreakdown?: {
    stars5: number;
    stars4: number;
    stars3: number;
    stars2: number;
    stars1: number;
  };
  description?: string;
  image?: string;
  imageUrl?: string;
  additionalImages?: string[];
  availableStock: number;
  reservedStock: number;
  damagedStock: number;
  minStock: number;
  reorderLevel: number;
  recommendedReorderQty: number;
  avgDailyDemand: number;
  weightKg?: number;
  dimensions?: { length: number; width: number; height: number };
  specifications?: ProductSpecifications;
  handlingInstructions?: string;
  storageCondition?: string;
  tags?: string[];
  recentReviews?: ProductReview[];
  location: string; // e.g. Zone A - Shelf A-12
  zone: 'Zone A' | 'Zone B' | 'Zone C' | 'Zone D';
  similarProductIds: string[];
  status: InventoryStatus;
}

export interface OrderItem {
  productId: string;
  productName: string;
  sku: string;
  quantityRequested: number;
  quantityAllocated: number;
  quantityPicked: number;
  substituteProductId?: string;
  substituteProductName?: string;
  substituteQuantity?: number;
  unitPrice: number;
  location: string;
}

export interface PriorityBreakdown {
  score: number; // 0 - 100
  level: OrderPriority;
  factors: {
    customerUrgency: { score: number; description: string };
    deliveryDeadline: { score: number; description: string };
    orderAge: { score: number; description: string };
    stockAvailability: { score: number; description: string };
    customerTier: { score: number; description: string };
    workloadImpact: { score: number; description: string };
  };
  recommendation: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerTier: 'Enterprise VIP' | 'Priority Plus' | 'Standard B2B' | 'Retail';
  items: OrderItem[];
  priority: OrderPriority;
  priorityScore: number;
  priorityReason: string;
  status: OrderStatus;
  stockStatus: 'In Stock' | 'Partially In Stock' | 'Out of Stock' | 'Substituted';
  createdAt: string;
  deliveryDeadline: string;
  assignedPicker?: string;
  assignedPacker?: string;
  pickingProgress?: {
    totalItems: number;
    pickedItems: number;
    zone: string;
    startedAt?: string;
    completedAt?: string;
  };
  packingDetails?: {
    packageType: PackageType;
    weightKg: number;
    stationId: string;
    packedAt?: string;
  };
  qualityInspection?: {
    status: 'PENDING' | 'PASSED' | 'FAILED';
    inspector: string;
    inspectedAt?: string;
    checklist: {
      quantityVerified: boolean;
      conditionPassed: boolean;
      packagingPassed: boolean;
      barcodeVerified: boolean;
    };
    notes?: string;
  };
  dispatchDetails?: {
    carrier: string;
    trackingNumber: string;
    dispatchedAt?: string;
    estimatedDelivery?: string;
    status: 'Ready' | 'Dispatched' | 'In Transit' | 'Delivered';
  };
  exceptionId?: string;
  notes?: string;
}

export interface PickingTask {
  id: string;
  orderId: string;
  orderNumber: string;
  productId: string;
  productName: string;
  sku: string;
  location: string;
  zone: string;
  shelf: string;
  quantityToPick: number;
  quantityPicked: number;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'EXCEPTION';
  assignedPicker: string;
  pickerAvatar?: string;
  priority: OrderPriority;
  startedAt?: string;
  completedAt?: string;
}

export interface PackingTask {
  id: string;
  orderId: string;
  orderNumber: string;
  customerName: string;
  itemCount: number;
  packageType: PackageType;
  weightKg: number;
  stationId: string;
  status: 'QUEUED' | 'IN_PROGRESS' | 'COMPLETED' | 'DAMAGED_REPORTED';
  assignedPacker: string;
  priority: OrderPriority;
  startedAt?: string;
}

export interface WarehouseException {
  id: string;
  exceptionNumber: string;
  type: ExceptionType;
  orderId?: string;
  orderNumber?: string;
  productId?: string;
  productName?: string;
  zone?: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  status: ExceptionStatus;
  createdAt: string;
  
  // The core 3-part framework required by UX Guidelines
  whatHappened: string;
  whyHappened: string;
  nextStepRecommendation: string;
  
  // Smart Decision Engine Options
  availableDecisions: {
    id: string;
    title: string;
    action: string;
    reason: string;
    confidence: number;
    recommended?: boolean;
    data?: any;
  }[];
  
  resolution?: {
    resolvedAt: string;
    resolvedBy: string;
    decisionTaken: string;
    notes: string;
  };
}

export interface Picker {
  id: string;
  name: string;
  currentZone: 'Zone A' | 'Zone B' | 'Zone C' | 'Zone D';
  status: 'AVAILABLE' | 'PICKING' | 'ON_BREAK' | 'OFFLINE';
  completedTasksToday: number;
  picksPerHour: number;
  accuracyRate: number;
}

export interface WarehouseZone {
  id: string;
  name: string;
  code: 'Zone A' | 'Zone B' | 'Zone C' | 'Zone D' | 'Packing Area' | 'Dispatch Area';
  workload: 'HIGH' | 'MEDIUM' | 'LOW';
  activeOrders: number;
  pendingPicks: number;
  assignedStaff: number;
  capacityUtilization: number; // 0 - 100%
  bottleneckScore: number; // 0 - 100
}

export interface BottleneckInfo {
  stage: 'Picking' | 'Packing' | 'Quality Inspection' | 'Dispatch' | 'Inventory Storage';
  avgTimeMinutes: number;
  targetTimeMinutes: number;
  queueLength: number;
  severity: 'CRITICAL' | 'WARNING' | 'HEALTHY';
  zoneOrStation: string;
  issueDescription: string;
  aiRecommendation: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'CRITICAL' | 'WARNING' | 'INFO' | 'SUCCESS';
  timestamp: string;
  read: boolean;
  link?: string;
}

export interface WarehouseMetrics {
  totalOrders: number;
  pendingOrders: number;
  ordersPicking: number;
  ordersPacking: number;
  readyToDispatch: number;
  dispatchedToday: number;
  lowStockCount: number;
  outOfStockCount: number;
  criticalExceptionsCount: number;
  avgPickingMinutes: number;
  avgPackingMinutes: number;
  fulfillmentRate: number; // percentage
  onTimeDispatchRate: number; // percentage
}
