import { Product, Order, WarehouseException, Picker, WarehouseZone, NotificationItem, BottleneckInfo } from '../types';
import { INITIAL_PRODUCTS } from './initialProducts';

export { INITIAL_PRODUCTS };

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ORD-1042',
    orderNumber: '#1042',
    customerName: 'Apex Logistics & Retail Corp',
    customerTier: 'Enterprise VIP',
    items: [
      {
        productId: 'P-104',
        productName: 'Nike Air Zoom Running Shoes - Black (Size 10)',
        sku: 'SHOE-NK-ZM-BLK-10',
        quantityRequested: 10,
        quantityAllocated: 7, // 7 available, 3 shortage!
        quantityPicked: 0,
        unitPrice: 139.99,
        location: 'Zone B - Shelf B-12'
      }
    ],
    priority: 'CRITICAL',
    priorityScore: 94,
    priorityReason: 'Enterprise VIP customer • Delivery deadline approaching in 3 hours • Stock shortage requiring AI decision',
    status: 'PARTIALLY_ALLOCATED',
    stockStatus: 'Partially In Stock',
    createdAt: '2026-08-17T08:15:00Z',
    deliveryDeadline: '2026-08-17T14:00:00Z',
    notes: 'Urgent retail restocking contract. SLA penalty applies if delayed.'
  },
  {
    id: 'ORD-1043',
    orderNumber: '#1043',
    customerName: 'Global Tech Distribution Ltd',
    customerTier: 'Enterprise VIP',
    items: [
      {
        productId: 'P-101',
        productName: 'Industrial Barcode Scanner Pro 2D',
        sku: 'ELEC-SCAN-101',
        quantityRequested: 4,
        quantityAllocated: 4,
        quantityPicked: 4,
        unitPrice: 249.99,
        location: 'Zone A - Shelf A-04'
      },
      {
        productId: 'P-114',
        productName: 'High-Tack Acrylic Packing Tape Clear (6 Rolls)',
        sku: 'PKG-TAPE-6PK',
        quantityRequested: 6,
        quantityAllocated: 6,
        quantityPicked: 6,
        unitPrice: 22.00,
        location: 'Zone D - Shelf D-05'
      }
    ],
    priority: 'CRITICAL',
    priorityScore: 91,
    priorityReason: 'VIP SLA same-day guarantee • Full inventory allocated • Quality inspection in progress',
    status: 'QUALITY_CHECK',
    stockStatus: 'In Stock',
    createdAt: '2026-08-17T07:30:00Z',
    deliveryDeadline: '2026-08-17T15:30:00Z',
    assignedPicker: 'Marcus Vance',
    assignedPacker: 'Elena Rostova',
    packingDetails: {
      packageType: 'Medium Box',
      weightKg: 4.8,
      stationId: 'Packing Station 02',
      packedAt: '2026-08-17T09:45:00Z'
    },
    qualityInspection: {
      status: 'PENDING',
      inspector: 'David Kim',
      checklist: {
        quantityVerified: true,
        conditionPassed: true,
        packagingPassed: true,
        barcodeVerified: true
      }
    }
  },
  {
    id: 'ORD-1044',
    orderNumber: '#1044',
    customerName: 'Prime fulfillment Hubs',
    customerTier: 'Priority Plus',
    items: [
      {
        productId: 'P-110',
        productName: 'Thermal Shipping Label Rolls 4x6 (1000/roll)',
        sku: 'PKG-LBL-4X6-1000',
        quantityRequested: 8,
        quantityAllocated: 3,
        quantityPicked: 0,
        unitPrice: 28.50,
        location: 'Zone D - Shelf D-08'
      }
    ],
    priority: 'HIGH',
    priorityScore: 82,
    priorityReason: 'Low stock shortage detected • Fast moving SKU • Priority tier',
    status: 'PARTIALLY_ALLOCATED',
    stockStatus: 'Partially In Stock',
    createdAt: '2026-08-17T08:40:00Z',
    deliveryDeadline: '2026-08-17T18:00:00Z'
  },
  {
    id: 'ORD-1045',
    orderNumber: '#1045',
    customerName: 'Metro SafeWorks Supplies',
    customerTier: 'Standard B2B',
    items: [
      {
        productId: 'P-118',
        productName: 'Industrial High-Visibility Safety Vest (Orange / XL)',
        sku: 'SAFE-VST-ORG-XL',
        quantityRequested: 10,
        quantityAllocated: 10,
        quantityPicked: 5, // 5 / 10 picked
        unitPrice: 14.50,
        location: 'Zone C - Shelf C-02'
      },
      {
        productId: 'P-121',
        productName: 'Nitrile Coated Precision Grip Work Gloves (Size 9 / L)',
        sku: 'SAFE-GLV-NIT-L',
        quantityRequested: 12,
        quantityAllocated: 12,
        quantityPicked: 0,
        unitPrice: 8.50,
        location: 'Zone C - Shelf C-10'
      }
    ],
    priority: 'HIGH',
    priorityScore: 78,
    priorityReason: 'Multi-zone pick task • Standard B2B shipment schedule',
    status: 'PICKING',
    stockStatus: 'In Stock',
    createdAt: '2026-08-17T08:50:00Z',
    deliveryDeadline: '2026-08-17T20:00:00Z',
    assignedPicker: 'Sarah Jenkins',
    pickingProgress: {
      totalItems: 22,
      pickedItems: 5,
      zone: 'Zone C',
      startedAt: '2026-08-17T09:30:00Z'
    }
  },
  {
    id: 'ORD-1046',
    orderNumber: '#1046',
    customerName: 'Titan Industrial Systems',
    customerTier: 'Priority Plus',
    items: [
      {
        productId: 'P-108',
        productName: 'Heavy Duty Corrugated Box (18x14x12) - Pack of 25',
        sku: 'PKG-BOX-181412',
        quantityRequested: 15,
        quantityAllocated: 15,
        quantityPicked: 15,
        unitPrice: 48.00,
        location: 'Zone D - Shelf D-01'
      }
    ],
    priority: 'MEDIUM',
    priorityScore: 68,
    priorityReason: 'Bulk packaging order • Ready for packing stage',
    status: 'PACKING',
    stockStatus: 'In Stock',
    createdAt: '2026-08-17T09:00:00Z',
    deliveryDeadline: '2026-08-18T10:00:00Z',
    assignedPicker: 'Marcus Vance',
    assignedPacker: 'Carlos Mendez',
    packingDetails: {
      packageType: 'Pallet / Crate',
      weightKg: 38.5,
      stationId: 'Packing Station 03'
    }
  },
  {
    id: 'ORD-1047',
    orderNumber: '#1047',
    customerName: 'Nordic Outfitters Express',
    customerTier: 'Enterprise VIP',
    items: [
      {
        productId: 'P-105',
        productName: 'Nike Air Zoom Running Shoes - Wolf Grey (Size 10)',
        sku: 'SHOE-NK-ZM-GRY-10',
        quantityRequested: 5,
        quantityAllocated: 5,
        quantityPicked: 5,
        unitPrice: 139.99,
        location: 'Zone B - Shelf B-14'
      }
    ],
    priority: 'HIGH',
    priorityScore: 86,
    priorityReason: 'Quality passed • Ready for carrier handover',
    status: 'READY_FOR_DISPATCH',
    stockStatus: 'In Stock',
    createdAt: '2026-08-17T07:10:00Z',
    deliveryDeadline: '2026-08-17T16:00:00Z',
    assignedPicker: 'James Cooper',
    assignedPacker: 'Elena Rostova',
    qualityInspection: {
      status: 'PASSED',
      inspector: 'David Kim',
      inspectedAt: '2026-08-17T09:50:00Z',
      checklist: {
        quantityVerified: true,
        conditionPassed: true,
        packagingPassed: true,
        barcodeVerified: true
      },
      notes: 'All items pristine, barcode scans verified.'
    },
    dispatchDetails: {
      carrier: 'FedEx Express Freight',
      trackingNumber: 'FDX-98234-8841',
      status: 'Ready',
      estimatedDelivery: '2026-08-18T12:00:00Z'
    }
  },
  {
    id: 'ORD-1048',
    orderNumber: '#1048',
    customerName: 'Pacific Rim Logistics',
    customerTier: 'Standard B2B',
    items: [
      {
        productId: 'P-112',
        productName: 'Ergonomic Safety Utility Cutter Auto-Retracting',
        sku: 'TOOL-CUT-AUTO',
        quantityRequested: 5,
        quantityAllocated: 0,
        quantityPicked: 0,
        unitPrice: 16.90,
        location: 'Zone A - Shelf A-11'
      }
    ],
    priority: 'CRITICAL',
    priorityScore: 88,
    priorityReason: 'Zero available stock • Substitution recommended with P-113',
    status: 'EXCEPTION',
    stockStatus: 'Out of Stock',
    createdAt: '2026-08-17T08:00:00Z',
    deliveryDeadline: '2026-08-17T17:00:00Z',
    exceptionId: 'EXC-801'
  },
  {
    id: 'ORD-1038',
    orderNumber: '#1038',
    customerName: 'Speedy Express Direct',
    customerTier: 'Retail',
    items: [
      {
        productId: 'P-119',
        productName: 'Industrial High-Visibility Safety Vest (Neon Yellow / XL)',
        sku: 'SAFE-VST-YLW-XL',
        quantityRequested: 2,
        quantityAllocated: 2,
        quantityPicked: 2,
        unitPrice: 14.50,
        location: 'Zone C - Shelf C-03'
      }
    ],
    priority: 'LOW',
    priorityScore: 45,
    priorityReason: 'Standard retail delivery fulfilled',
    status: 'DISPATCHED',
    stockStatus: 'In Stock',
    createdAt: '2026-08-17T06:30:00Z',
    deliveryDeadline: '2026-08-17T17:00:00Z',
    dispatchDetails: {
      carrier: 'UPS Ground',
      trackingNumber: '1Z9999999999999999',
      dispatchedAt: '2026-08-17T09:15:00Z',
      estimatedDelivery: '2026-08-18T15:00:00Z',
      status: 'Dispatched'
    }
  },
  {
    id: 'ORD-1039',
    orderNumber: '#1039',
    customerName: 'Harbor Shipping Supply Co',
    customerTier: 'Enterprise VIP',
    items: [
      {
        productId: 'P-125',
        productName: 'Smart Pallet Stretch Wrap 80 Gauge 18in x 1500ft',
        sku: 'PKG-STRETCH-1815',
        quantityRequested: 6,
        quantityAllocated: 4,
        quantityPicked: 0,
        unitPrice: 32.00,
        location: 'Zone D - Shelf D-18'
      }
    ],
    priority: 'HIGH',
    priorityScore: 79,
    priorityReason: 'Low stock shortage • Competing with ORD-1049 for remaining rolls',
    status: 'CREATED',
    stockStatus: 'Partially In Stock',
    createdAt: '2026-08-17T09:10:00Z',
    deliveryDeadline: '2026-08-18T14:00:00Z'
  },
  {
    id: 'ORD-1049',
    orderNumber: '#1049',
    customerName: 'Delta Warehousing Solutions',
    customerTier: 'Standard B2B',
    items: [
      {
        productId: 'P-125',
        productName: 'Smart Pallet Stretch Wrap 80 Gauge 18in x 1500ft',
        sku: 'PKG-STRETCH-1815',
        quantityRequested: 4,
        quantityAllocated: 0,
        quantityPicked: 0,
        unitPrice: 32.00,
        location: 'Zone D - Shelf D-18'
      }
    ],
    priority: 'MEDIUM',
    priorityScore: 58,
    priorityReason: 'Secondary priority behind ORD-1039 for limited stock',
    status: 'CREATED',
    stockStatus: 'Partially In Stock',
    createdAt: '2026-08-17T09:20:00Z',
    deliveryDeadline: '2026-08-19T10:00:00Z'
  },
  {
    id: 'ORD-1050',
    orderNumber: '#1050',
    customerName: 'AeroSpace Component Corp',
    customerTier: 'Enterprise VIP',
    items: [
      {
        productId: 'P-116',
        productName: 'Precision Electronic Digital Scale 50kg / 110lbs',
        sku: 'ELEC-SCL-50KG',
        quantityRequested: 2,
        quantityAllocated: 2,
        quantityPicked: 0,
        unitPrice: 119.00,
        location: 'Zone A - Shelf A-20'
      },
      {
        productId: 'P-103',
        productName: 'Rugged Wireless QR & Barcode Reader',
        sku: 'ELEC-SCAN-103',
        quantityRequested: 2,
        quantityAllocated: 2,
        quantityPicked: 0,
        unitPrice: 265.50,
        location: 'Zone A - Shelf A-06'
      }
    ],
    priority: 'HIGH',
    priorityScore: 84,
    priorityReason: 'High value electronics order • Picking queue in Zone A',
    status: 'ALLOCATED',
    stockStatus: 'In Stock',
    createdAt: '2026-08-17T09:05:00Z',
    deliveryDeadline: '2026-08-17T19:00:00Z'
  },
  {
    id: 'ORD-1051',
    orderNumber: '#1051',
    customerName: 'Beacon Safety Products',
    customerTier: 'Priority Plus',
    items: [
      {
        productId: 'P-127',
        productName: 'Industrial First Aid Station Cabinet (250 Person)',
        sku: 'SAFE-AID-250',
        quantityRequested: 1,
        quantityAllocated: 1,
        quantityPicked: 1,
        unitPrice: 189.00,
        location: 'Zone C - Shelf C-20'
      }
    ],
    priority: 'MEDIUM',
    priorityScore: 65,
    priorityReason: 'Passed QC, queued for dispatch manifest',
    status: 'READY_FOR_DISPATCH',
    stockStatus: 'In Stock',
    createdAt: '2026-08-17T07:45:00Z',
    deliveryDeadline: '2026-08-18T11:00:00Z',
    qualityInspection: {
      status: 'PASSED',
      inspector: 'David Kim',
      inspectedAt: '2026-08-17T09:30:00Z',
      checklist: {
        quantityVerified: true,
        conditionPassed: true,
        packagingPassed: true,
        barcodeVerified: true
      }
    },
    dispatchDetails: {
      carrier: 'DHL Freight Express',
      trackingNumber: 'DHL-55419-7712',
      status: 'Ready',
      estimatedDelivery: '2026-08-18T14:00:00Z'
    }
  },
  {
    id: 'ORD-1052',
    orderNumber: '#1052',
    customerName: 'Zenith Logistics Hub',
    customerTier: 'Standard B2B',
    items: [
      {
        productId: 'P-129',
        productName: 'Adjustable Steel Shelf Bin Dividers (Pack of 10)',
        sku: 'EQP-BIN-DIV-10',
        quantityRequested: 5,
        quantityAllocated: 5,
        quantityPicked: 5,
        unitPrice: 31.00,
        location: 'Zone A - Shelf A-30'
      }
    ],
    priority: 'LOW',
    priorityScore: 50,
    priorityReason: 'Standard equipment replenishment',
    status: 'PACKING',
    stockStatus: 'In Stock',
    createdAt: '2026-08-17T08:20:00Z',
    deliveryDeadline: '2026-08-18T16:00:00Z',
    assignedPacker: 'Carlos Mendez',
    packingDetails: {
      packageType: 'Medium Box',
      weightKg: 6.2,
      stationId: 'Packing Station 01'
    }
  },
  {
    id: 'ORD-1053',
    orderNumber: '#1053',
    customerName: 'Vanguard Retailers',
    customerTier: 'Retail',
    items: [
      {
        productId: 'P-106',
        productName: 'Adidas Ultraboost Light Running Shoes - Core Black (Size 10)',
        sku: 'SHOE-AD-UB-BLK-10',
        quantityRequested: 2,
        quantityAllocated: 2,
        quantityPicked: 0,
        unitPrice: 145.00,
        location: 'Zone B - Shelf B-16'
      }
    ],
    priority: 'LOW',
    priorityScore: 48,
    priorityReason: 'Allocated • Pending picker assignment in Zone B',
    status: 'ALLOCATED',
    stockStatus: 'In Stock',
    createdAt: '2026-08-17T09:35:00Z',
    deliveryDeadline: '2026-08-19T18:00:00Z'
  },
  {
    id: 'ORD-1054',
    orderNumber: '#1054',
    customerName: 'Silverline Manufacturing',
    customerTier: 'Enterprise VIP',
    items: [
      {
        productId: 'P-122',
        productName: 'Cut-Resistant Level 5 Safety Work Gloves (Size 9 / L)',
        sku: 'SAFE-GLV-CUT5-L',
        quantityRequested: 10,
        quantityAllocated: 10,
        quantityPicked: 10,
        unitPrice: 15.20,
        location: 'Zone C - Shelf C-11'
      }
    ],
    priority: 'HIGH',
    priorityScore: 81,
    priorityReason: 'In quality check inspection queue',
    status: 'QUALITY_CHECK',
    stockStatus: 'In Stock',
    createdAt: '2026-08-17T08:10:00Z',
    deliveryDeadline: '2026-08-17T18:30:00Z',
    assignedPicker: 'Sarah Jenkins',
    assignedPacker: 'Elena Rostova',
    qualityInspection: {
      status: 'PENDING',
      inspector: 'David Kim',
      checklist: {
        quantityVerified: true,
        conditionPassed: true,
        packagingPassed: false,
        barcodeVerified: true
      }
    }
  },
  {
    id: 'ORD-1035',
    orderNumber: '#1035',
    customerName: 'Frontier Industrial Goods',
    customerTier: 'Standard B2B',
    items: [
      {
        productId: 'P-113',
        productName: 'Heavy Duty Metal Utility Knife with 10 Spare Blades',
        sku: 'TOOL-CUT-MTL',
        quantityRequested: 4,
        quantityAllocated: 4,
        quantityPicked: 4,
        unitPrice: 19.50,
        location: 'Zone A - Shelf A-12'
      }
    ],
    priority: 'LOW',
    priorityScore: 40,
    priorityReason: 'Order completed and delivered',
    status: 'DELIVERED',
    stockStatus: 'In Stock',
    createdAt: '2026-08-16T14:00:00Z',
    deliveryDeadline: '2026-08-17T12:00:00Z',
    dispatchDetails: {
      carrier: 'FedEx Ground',
      trackingNumber: 'FDX-77382-9901',
      dispatchedAt: '2026-08-16T18:00:00Z',
      estimatedDelivery: '2026-08-17T11:30:00Z',
      status: 'Delivered'
    }
  }
];

export const INITIAL_EXCEPTIONS: WarehouseException[] = [
  {
    id: 'EXC-801',
    exceptionNumber: 'EXC-2026-801',
    type: 'Stock Shortage',
    orderId: 'ORD-1042',
    orderNumber: '#1042',
    productId: 'P-104',
    productName: 'Nike Air Zoom Running Shoes - Black (Size 10)',
    zone: 'Zone B',
    severity: 'CRITICAL',
    status: 'OPEN',
    createdAt: '2026-08-17T08:15:30Z',
    whatHappened: 'Stock shortage detected. Order #1042 requires 10 units of Nike Air Zoom Running Shoes - Black, but only 7 usable units are in stock (Shortage: 3 units).',
    whyHappened: 'High demand spike over the weekend depleted safety stock buffer before the scheduled replenishment cycle.',
    nextStepRecommendation: 'Allocate 7 available units immediately to protect SLA, and substitute the remaining 3 units with Wolf Grey (P-105, 92% similarity, 22 units in stock).',
    availableDecisions: [
      {
        id: 'DEC-01',
        title: 'Partial Allocation + Substitute',
        action: 'SUBSTITUTE_PARTIAL',
        reason: 'Product P-105 (Wolf Grey) has 92% similarity score, exact same price ($139.99), and 22 available units in stock in Shelf B-14.',
        confidence: 94,
        recommended: true,
        data: { substituteProductId: 'P-105', allocatedQty: 7, substituteQty: 3 }
      },
      {
        id: 'DEC-02',
        title: 'Partial Allocate Only (Ship 7 now)',
        action: 'PARTIAL_ONLY',
        reason: 'Ship the 7 available units now and mark 3 units for immediate backorder fulfillment upon supplier arrival.',
        confidence: 82,
        recommended: false,
        data: { allocatedQty: 7, backorderQty: 3 }
      },
      {
        id: 'DEC-03',
        title: 'Create Urgent Reorder (30 units)',
        action: 'REORDER_EXPEDITE',
        reason: 'Issue PO to Nike Distribution for 30 units with 24-hr expedited shipping.',
        confidence: 76,
        recommended: false,
        data: { reorderQty: 30 }
      },
      {
        id: 'DEC-04',
        title: 'Re-prioritize Competing Orders',
        action: 'REALLOCATE_COMPETING',
        reason: 'Reclaim 3 units reserved on lower-priority retail order #1053.',
        confidence: 70,
        recommended: false
      }
    ]
  },
  {
    id: 'EXC-802',
    exceptionNumber: 'EXC-2026-802',
    type: 'Wrong Product',
    orderId: 'ORD-1048',
    orderNumber: '#1048',
    productId: 'P-112',
    productName: 'Ergonomic Safety Utility Cutter Auto-Retracting',
    zone: 'Zone A',
    severity: 'HIGH',
    status: 'OPEN',
    createdAt: '2026-08-17T08:05:00Z',
    whatHappened: 'Zero available inventory for SKU TOOL-CUT-AUTO. 4 units in bin are damaged.',
    whyHappened: 'Water leak incident in Shelf A-11 damaged the remaining physical units.',
    nextStepRecommendation: 'Substitute with Heavy Duty Metal Utility Knife (P-113, 35 units available in adjacent Shelf A-12).',
    availableDecisions: [
      {
        id: 'DEC-11',
        title: 'Direct Substitute with P-113',
        action: 'SUBSTITUTE_FULL',
        reason: 'P-113 meets all safety specs, contains 10 extra blades, and has 35 units in adjacent shelf A-12.',
        confidence: 96,
        recommended: true,
        data: { substituteProductId: 'P-113', quantity: 5 }
      },
      {
        id: 'DEC-12',
        title: 'Backorder and Hold Order',
        action: 'BACKORDER',
        reason: 'Notify customer and hold shipment until replacement batch arrives on Thursday.',
        confidence: 65,
        recommended: false
      }
    ]
  },
  {
    id: 'EXC-803',
    exceptionNumber: 'EXC-2026-803',
    type: 'Damaged Item',
    orderId: 'ORD-1054',
    orderNumber: '#1054',
    productId: 'P-122',
    productName: 'Cut-Resistant Level 5 Safety Work Gloves',
    zone: 'Zone C',
    severity: 'MEDIUM',
    status: 'OPEN',
    createdAt: '2026-08-17T08:25:00Z',
    whatHappened: 'Outer plastic packaging torn during picking transit; failed visual QC check at Station 02.',
    whyHappened: 'Conveyor belt snag damaged outer poly wrap.',
    nextStepRecommendation: 'Re-bag item at Quality Inspection rework bench and replace barcode label.',
    availableDecisions: [
      {
        id: 'DEC-21',
        title: 'Rework & Re-package at Station',
        action: 'REWORK_PACKAGING',
        reason: 'Product glove material itself is undamaged. Re-bagging takes 90 seconds.',
        confidence: 98,
        recommended: true
      },
      {
        id: 'DEC-22',
        title: 'Swap with Fresh Stock from Shelf C-11',
        action: 'SWAP_STOCK',
        reason: 'Pull pristine unit from Shelf C-11 (62 available) and log damaged unit to scrap bin.',
        confidence: 90,
        recommended: false
      }
    ]
  },
  {
    id: 'EXC-804',
    exceptionNumber: 'EXC-2026-804',
    type: 'Picking Delay',
    orderId: 'ORD-1045',
    orderNumber: '#1045',
    zone: 'Zone C',
    severity: 'MEDIUM',
    status: 'OPEN',
    createdAt: '2026-08-17T09:35:00Z',
    whatHappened: 'Picking elapsed time exceeded 25-minute benchmark threshold for Order #1045.',
    whyHappened: 'Zone C aisle congestion due to simultaneous bulk replenishment and picking operations.',
    nextStepRecommendation: 'Assign secondary picker (Marcus Vance) to assist Sarah Jenkins with the remaining 17 items in Shelf C-10.',
    availableDecisions: [
      {
        id: 'DEC-31',
        title: 'Split Pick Task to Secondary Picker',
        action: 'SPLIT_PICK_TASK',
        reason: 'Marcus Vance is currently available with 42 picks/hr efficiency rating.',
        confidence: 92,
        recommended: true
      }
    ]
  },
  {
    id: 'EXC-805',
    exceptionNumber: 'EXC-2026-805',
    type: 'Packing Delay',
    zone: 'Packing Area',
    severity: 'HIGH',
    status: 'OPEN',
    createdAt: '2026-08-17T09:40:00Z',
    whatHappened: 'Packing Station 03 processing time increased by 27% above operational baseline.',
    whyHappened: 'Thermal label printer ribbon jam causing station queue backlog (6 orders waiting).',
    nextStepRecommendation: 'Reroute incoming packing batches to Packing Station 01 and 02 while printer technician services Station 03.',
    availableDecisions: [
      {
        id: 'DEC-41',
        title: 'Auto-Reroute Queue to Stations 01 & 02',
        action: 'REROUTE_STATIONS',
        reason: 'Stations 01 and 02 have 45% idle capacity and functional printers.',
        confidence: 95,
        recommended: true
      }
    ]
  },
  {
    id: 'EXC-806',
    exceptionNumber: 'EXC-2026-806',
    type: 'Dispatch Delay',
    orderId: 'ORD-1043',
    orderNumber: '#1043',
    severity: 'HIGH',
    status: 'OPEN',
    createdAt: '2026-08-17T09:10:00Z',
    whatHappened: 'Carrier cutoff window in 45 minutes for FedEx Freight same-day departure.',
    whyHappened: 'Order is waiting at Quality Inspection table due to inspector workload.',
    nextStepRecommendation: 'Expedite Quality Check inspector David Kim directly to Order #1043.',
    availableDecisions: [
      {
        id: 'DEC-51',
        title: 'Fast-Track QC Inspection',
        action: 'FAST_TRACK_QC',
        reason: 'Immediate 2-minute barcode verification will allow order to meet 10:30 AM freight departure.',
        confidence: 97,
        recommended: true
      }
    ]
  }
];

export const INITIAL_PICKERS: Picker[] = [
  {
    id: 'PICK-01',
    name: 'Marcus Vance',
    currentZone: 'Zone A',
    status: 'AVAILABLE',
    completedTasksToday: 38,
    picksPerHour: 44.5,
    accuracyRate: 99.4
  },
  {
    id: 'PICK-02',
    name: 'Sarah Jenkins',
    currentZone: 'Zone C',
    status: 'PICKING',
    completedTasksToday: 31,
    picksPerHour: 39.2,
    accuracyRate: 98.8
  },
  {
    id: 'PICK-03',
    name: 'James Cooper',
    currentZone: 'Zone B',
    status: 'AVAILABLE',
    completedTasksToday: 42,
    picksPerHour: 46.1,
    accuracyRate: 99.8
  },
  {
    id: 'PICK-04',
    name: 'Aaliyah Patel',
    currentZone: 'Zone C',
    status: 'AVAILABLE',
    completedTasksToday: 29,
    picksPerHour: 37.8,
    accuracyRate: 99.1
  },
  {
    id: 'PICK-05',
    name: 'Liam O’Connor',
    currentZone: 'Zone D',
    status: 'PICKING',
    completedTasksToday: 35,
    picksPerHour: 41.0,
    accuracyRate: 99.0
  }
];

export const INITIAL_ZONES: WarehouseZone[] = [
  {
    id: 'ZONE-A',
    name: 'Zone A — High Value & Electronics',
    code: 'Zone A',
    workload: 'HIGH',
    activeOrders: 12,
    pendingPicks: 18,
    assignedStaff: 3,
    capacityUtilization: 88,
    bottleneckScore: 78
  },
  {
    id: 'ZONE-B',
    name: 'Zone B — Footwear & Apparel',
    code: 'Zone B',
    workload: 'HIGH',
    activeOrders: 9,
    pendingPicks: 14,
    assignedStaff: 2,
    capacityUtilization: 82,
    bottleneckScore: 72
  },
  {
    id: 'ZONE-C',
    name: 'Zone C — Safety & Protective Equipment',
    code: 'Zone C',
    workload: 'LOW',
    activeOrders: 4,
    pendingPicks: 5,
    assignedStaff: 4,
    capacityUtilization: 35,
    bottleneckScore: 24
  },
  {
    id: 'ZONE-D',
    name: 'Zone D — Packaging & Bulk Supplies',
    code: 'Zone D',
    workload: 'MEDIUM',
    activeOrders: 8,
    pendingPicks: 11,
    assignedStaff: 3,
    capacityUtilization: 64,
    bottleneckScore: 48
  },
  {
    id: 'ZONE-PACK',
    name: 'Packing & Staging Area',
    code: 'Packing Area',
    workload: 'HIGH',
    activeOrders: 11,
    pendingPicks: 0,
    assignedStaff: 3,
    capacityUtilization: 89,
    bottleneckScore: 81
  },
  {
    id: 'ZONE-DISPATCH',
    name: 'Freight & Dispatch Docks',
    code: 'Dispatch Area',
    workload: 'MEDIUM',
    activeOrders: 6,
    pendingPicks: 0,
    assignedStaff: 2,
    capacityUtilization: 58,
    bottleneckScore: 42
  }
];

export const INITIAL_BOTTLENECKS: BottleneckInfo[] = [
  {
    stage: 'Picking',
    avgTimeMinutes: 18,
    targetTimeMinutes: 12,
    queueLength: 12,
    severity: 'CRITICAL',
    zoneOrStation: 'Zone A (Electronics)',
    issueDescription: '12 orders queued in Zone A with only 1 active picker while Zone C has 4 pickers on low workload.',
    aiRecommendation: 'Move 2 available pickers (Sarah Jenkins, Aaliyah Patel) from Zone C to Zone A immediately.'
  },
  {
    stage: 'Packing',
    avgTimeMinutes: 14,
    targetTimeMinutes: 8,
    queueLength: 6,
    severity: 'WARNING',
    zoneOrStation: 'Packing Station 03',
    issueDescription: 'Average processing time increased by 27% due to intermittent label printer jams.',
    aiRecommendation: 'Auto-reroute overflow packing jobs to Station 01 and dispatch maintenance.'
  },
  {
    stage: 'Inventory Storage',
    avgTimeMinutes: 0,
    targetTimeMinutes: 0,
    queueLength: 4,
    severity: 'WARNING',
    zoneOrStation: 'Shelf B-12 / D-08',
    issueDescription: 'Product P-104 and P-110 below critical reorder safety thresholds.',
    aiRecommendation: 'Execute automated PO replenishment for 40 units of P-104 and 80 rolls of P-110.'
  }
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'NOTIF-01',
    title: 'Critical Stock Shortage',
    message: 'Order #1042 requires 10 units of Nike Air Zoom Running Shoes, only 7 available. AI substitute recommendation ready.',
    type: 'CRITICAL',
    timestamp: '10 minutes ago',
    read: false,
    link: '/allocation'
  },
  {
    id: 'NOTIF-02',
    title: 'Zone Bottleneck Alert',
    message: 'Zone A has 12 orders waiting. System recommends moving 2 pickers from Zone C to Zone A.',
    type: 'WARNING',
    timestamp: '25 minutes ago',
    read: false,
    link: '/picking'
  },
  {
    id: 'NOTIF-03',
    title: 'Reorder Safety Level Triggered',
    message: 'Product P-105 stock reached reorder threshold (4 units remaining). Reorder recommendation: 30 units.',
    type: 'WARNING',
    timestamp: '42 minutes ago',
    read: false,
    link: '/inventory'
  },
  {
    id: 'NOTIF-04',
    title: 'Dispatch SLA Warning',
    message: 'Order #1043 courier departure window closes in 45 minutes. Priority QC flag activated.',
    type: 'CRITICAL',
    timestamp: '1 hour ago',
    read: true,
    link: '/dispatch'
  },
  {
    id: 'NOTIF-05',
    title: 'Order Dispatched Successfully',
    message: 'Order #1038 handed over to UPS Ground (Tracking: 1Z9999999999999999).',
    type: 'SUCCESS',
    timestamp: '2 hours ago',
    read: true,
    link: '/dispatch'
  }
];
