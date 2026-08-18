import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  Product,
  Order,
  WarehouseException,
  Picker,
  WarehouseZone,
  NotificationItem,
  BottleneckInfo,
  WarehouseMetrics,
  OrderStatus,
  OrderPriority,
  PackageType,
  OrderItem
} from '../types';
import {
  INITIAL_PRODUCTS,
  INITIAL_ORDERS,
  INITIAL_EXCEPTIONS,
  INITIAL_PICKERS,
  INITIAL_ZONES,
  INITIAL_BOTTLENECKS,
  INITIAL_NOTIFICATIONS
} from '../data/initialData';
import { DecisionEngine } from '../services/decisionEngine';

interface WarehouseContextType {
  products: Product[];
  orders: Order[];
  exceptions: WarehouseException[];
  pickers: Picker[];
  zones: WarehouseZone[];
  bottlenecks: BottleneckInfo[];
  notifications: NotificationItem[];
  currentWarehouse: string;
  setCurrentWarehouse: (wh: string) => void;
  metrics: WarehouseMetrics;
  
  // Actions
  allocateOrder: (
    orderId: string,
    allocationType: 'FULL' | 'PARTIAL' | 'SUBSTITUTE' | 'BACKORDER' | 'REORDER',
    details?: {
      allocatedQty?: number;
      substituteProductId?: string;
      substituteQty?: number;
      backorderQty?: number;
      reorderQty?: number;
    }
  ) => void;
  
  startPicking: (orderId: string, pickerName?: string) => void;
  updatePickProgress: (orderId: string, pickedDelta: number) => void;
  completePicking: (orderId: string) => void;
  reportPickingIssue: (orderId: string, issueType: string, notes: string) => void;
  
  startPacking: (orderId: string, packerName?: string) => void;
  completePacking: (orderId: string, packageType: PackageType, weightKg: number, stationId: string) => void;
  reportPackingIssue: (orderId: string, issueType: string, notes: string) => void;
  
  passQualityCheck: (orderId: string, inspectorName: string, notes?: string) => void;
  failQualityCheck: (orderId: string, inspectorName: string, reason: string, notes: string) => void;
  
  dispatchOrder: (orderId: string, carrier: string, trackingNumber?: string) => void;
  
  resolveException: (exceptionId: string, decisionTitle: string, notes: string) => void;
  escalateException: (exceptionId: string) => void;
  
  reorderProduct: (productId: string, quantity: number) => void;
  adjustProductStock: (productId: string, deltaAvailable: number, deltaDamaged?: number) => void;
  updateProduct: (productId: string, updatedFields: Partial<Product>) => void;
  
  createNewOrder: (newOrder: Partial<Order> & { items: OrderItem[] }) => Order;
  
  rebalancePickers: (fromZone: string, toZone: string, count: number) => void;
  
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  
  resetToDefaultData: () => void;
  toastMessage: string | null;
  clearToast: () => void;
  showToast: (msg: string) => void;
  
  isCreateOrderOpen: boolean;
  initialOrderDraftItems: OrderItem[];
  openCreateOrderModal: (initialItems?: OrderItem[]) => void;
  closeCreateOrderModal: () => void;
}

const WarehouseContext = createContext<WarehouseContextType | undefined>(undefined);

const STORAGE_KEYS = {
  PRODUCTS: 'smart_warehouse_products_v1',
  ORDERS: 'smart_warehouse_orders_v1',
  EXCEPTIONS: 'smart_warehouse_exceptions_v1',
  PICKERS: 'smart_warehouse_pickers_v1',
  ZONES: 'smart_warehouse_zones_v1',
  NOTIFICATIONS: 'smart_warehouse_notifications_v1',
  WAREHOUSE: 'smart_warehouse_active_hub_v1',
};

export const WarehouseProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.ORDERS);
    return saved ? JSON.parse(saved) : INITIAL_ORDERS;
  });

  const [exceptions, setExceptions] = useState<WarehouseException[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.EXCEPTIONS);
    return saved ? JSON.parse(saved) : INITIAL_EXCEPTIONS;
  });

  const [pickers, setPickers] = useState<Picker[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.PICKERS);
    return saved ? JSON.parse(saved) : INITIAL_PICKERS;
  });

  const [zones, setZones] = useState<WarehouseZone[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.ZONES);
    return saved ? JSON.parse(saved) : INITIAL_ZONES;
  });

  const [bottlenecks, setBottlenecks] = useState<BottleneckInfo[]>(INITIAL_BOTTLENECKS);

  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
    return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
  });

  const [currentWarehouse, setCurrentWarehouse] = useState<string>(() => {
    return localStorage.getItem(STORAGE_KEYS.WAREHOUSE) || 'WH-East-01 (Main Distribution Center)';
  });

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isCreateOrderOpen, setIsCreateOrderOpen] = useState(false);
  const [initialOrderDraftItems, setInitialOrderDraftItems] = useState<OrderItem[]>([]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const clearToast = () => setToastMessage(null);

  const openCreateOrderModal = (initialItems?: OrderItem[]) => {
    if (initialItems && initialItems.length > 0) {
      setInitialOrderDraftItems(initialItems);
    }
    setIsCreateOrderOpen(true);
  };

  const closeCreateOrderModal = () => {
    setIsCreateOrderOpen(false);
    setInitialOrderDraftItems([]);
  };

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.EXCEPTIONS, JSON.stringify(exceptions));
  }, [exceptions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PICKERS, JSON.stringify(pickers));
  }, [pickers]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ZONES, JSON.stringify(zones));
  }, [zones]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.WAREHOUSE, currentWarehouse);
  }, [currentWarehouse]);

  // Compute live metrics
  const metrics: WarehouseMetrics = {
    totalOrders: orders.length,
    pendingOrders: orders.filter((o) => ['CREATED', 'PRIORITIZED', 'ALLOCATED', 'PARTIALLY_ALLOCATED'].includes(o.status)).length,
    ordersPicking: orders.filter((o) => o.status === 'PICKING').length,
    ordersPacking: orders.filter((o) => o.status === 'PACKING').length,
    readyToDispatch: orders.filter((o) => o.status === 'READY_FOR_DISPATCH').length,
    dispatchedToday: orders.filter((o) => ['DISPATCHED', 'IN_TRANSIT', 'DELIVERED'].includes(o.status)).length,
    lowStockCount: products.filter((p) => p.status === 'LOW_STOCK' || (p.availableStock <= p.minStock && p.availableStock > 0)).length,
    outOfStockCount: products.filter((p) => p.availableStock === 0).length,
    criticalExceptionsCount: exceptions.filter((e) => e.status === 'OPEN' && (e.severity === 'CRITICAL' || e.severity === 'HIGH')).length,
    avgPickingMinutes: 16.5,
    avgPackingMinutes: 11.2,
    fulfillmentRate: 98.4,
    onTimeDispatchRate: 97.2,
  };

  // 1. Allocate Order
  const allocateOrder = (
    orderId: string,
    allocationType: 'FULL' | 'PARTIAL' | 'SUBSTITUTE' | 'BACKORDER' | 'REORDER',
    details?: {
      allocatedQty?: number;
      substituteProductId?: string;
      substituteQty?: number;
      backorderQty?: number;
      reorderQty?: number;
    }
  ) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;

        let newStatus: OrderStatus = 'ALLOCATED';
        let stockStatus: Order['stockStatus'] = 'In Stock';
        let updatedItems = [...order.items];

        if (allocationType === 'SUBSTITUTE' && details?.substituteProductId) {
          const subProduct = products.find((p) => p.id === details.substituteProductId);
          updatedItems = updatedItems.map((item) => {
            return {
              ...item,
              quantityAllocated: details.allocatedQty ?? item.quantityAllocated,
              substituteProductId: subProduct?.id,
              substituteProductName: subProduct?.name,
              substituteQuantity: details.substituteQty || (item.quantityRequested - item.quantityAllocated)
            };
          });
          stockStatus = 'Substituted';
          newStatus = 'ALLOCATED';
          showToast(`Applied substitute ${subProduct?.name} to Order ${order.orderNumber}. Ready for picking.`);
        } else if (allocationType === 'PARTIAL') {
          updatedItems = updatedItems.map((item) => ({
            ...item,
            quantityAllocated: details?.allocatedQty ?? item.quantityAllocated
          }));
          newStatus = 'PARTIALLY_ALLOCATED';
          stockStatus = 'Partially In Stock';
          showToast(`Allocated available units for Order ${order.orderNumber}. Remaining placed on backorder.`);
        } else if (allocationType === 'BACKORDER') {
          newStatus = 'BACKORDERED';
          stockStatus = 'Out of Stock';
          showToast(`Order ${order.orderNumber} placed on active backorder.`);
        } else if (allocationType === 'REORDER') {
          showToast(`PO request created for Order ${order.orderNumber} replenishment.`);
        } else {
          // FULL
          updatedItems = updatedItems.map((item) => ({
            ...item,
            quantityAllocated: item.quantityRequested
          }));
          newStatus = 'ALLOCATED';
          stockStatus = 'In Stock';
          showToast(`Fully allocated inventory for Order ${order.orderNumber}.`);
        }

        return {
          ...order,
          items: updatedItems,
          status: newStatus,
          stockStatus
        };
      })
    );

    // If there was an open exception for this order, resolve it
    setExceptions((prev) =>
      prev.map((exc) => {
        if (exc.orderId === orderId && exc.status === 'OPEN') {
          return {
            ...exc,
            status: 'RESOLVED',
            resolution: {
              resolvedAt: new Date().toISOString(),
              resolvedBy: 'AI Decision Engine',
              decisionTaken: `Smart Allocation: ${allocationType}`,
              notes: 'Inventory shortage mitigated and order transitioned to allocation.'
            }
          };
        }
        return exc;
      })
    );
  };

  // 2. Picking
  const startPicking = (orderId: string, pickerName = 'Marcus Vance') => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        const totalItemsCount = order.items.reduce((sum, i) => sum + i.quantityAllocated + (i.substituteQuantity || 0), 0);
        return {
          ...order,
          status: 'PICKING',
          assignedPicker: pickerName,
          pickingProgress: {
            totalItems: totalItemsCount,
            pickedItems: order.pickingProgress?.pickedItems || 0,
            zone: order.items[0]?.location.split(' - ')[0] || 'Zone A',
            startedAt: new Date().toISOString()
          }
        };
      })
    );
    showToast(`Order assigned to picker ${pickerName}. Picking wave in progress.`);
  };

  const updatePickProgress = (orderId: string, pickedDelta: number) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        const currentPicked = order.pickingProgress?.pickedItems || 0;
        const total = order.pickingProgress?.totalItems || 1;
        const newPicked = Math.min(total, currentPicked + pickedDelta);

        const updatedOrder = {
          ...order,
          pickingProgress: {
            ...order.pickingProgress!,
            pickedItems: newPicked
          }
        };

        if (newPicked >= total) {
          updatedOrder.status = 'PACKING';
          updatedOrder.pickingProgress!.completedAt = new Date().toISOString();
          showToast(`All items picked for Order ${order.orderNumber}! Transferred to Packing Stage.`);
        }

        return updatedOrder;
      })
    );
  };

  const completePicking = (orderId: string) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        const total = order.pickingProgress?.totalItems || order.items.reduce((s, i) => s + i.quantityAllocated, 0);
        return {
          ...order,
          status: 'PACKING',
          pickingProgress: {
            totalItems: total,
            pickedItems: total,
            zone: order.items[0]?.location.split(' - ')[0] || 'Zone A',
            completedAt: new Date().toISOString()
          }
        };
      })
    );
    showToast(`Order ${orderId} picking completed. Staged at Packing Station.`);
  };

  const reportPickingIssue = (orderId: string, issueType: string, notes: string) => {
    const order = orders.find((o) => o.id === orderId);
    const newExc: WarehouseException = {
      id: `EXC-${Date.now().toString().slice(-4)}`,
      exceptionNumber: `EXC-2026-${Math.floor(100 + Math.random() * 900)}`,
      type: issueType as any,
      orderId,
      orderNumber: order?.orderNumber || orderId,
      severity: 'HIGH',
      status: 'OPEN',
      createdAt: new Date().toISOString(),
      whatHappened: `Issue reported during picking: ${issueType} for Order ${order?.orderNumber}. Notes: ${notes}`,
      whyHappened: 'Physical bin count variance or damaged packaging observed on shelf.',
      nextStepRecommendation: 'Verify alternate shelf stock or swap with substitute product from adjacent aisle.',
      availableDecisions: [
        {
          id: 'DEC-PICK-1',
          title: 'Substitute from Adjacent Shelf',
          action: 'SUBSTITUTE_ADJACENT',
          reason: 'Nearby compatible stock available in adjacent aisle.',
          confidence: 90,
          recommended: true
        }
      ]
    };
    setExceptions((prev) => [newExc, ...prev]);
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: 'EXCEPTION', exceptionId: newExc.id } : o))
    );
    showToast(`Exception logged for Order ${order?.orderNumber}. Alert dispatched to supervisors.`);
  };

  // 3. Packing
  const startPacking = (orderId: string, packerName = 'Elena Rostova') => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        const packaging = DecisionEngine.recommendPackaging(order.items);
        return {
          ...order,
          status: 'PACKING',
          assignedPacker: packerName,
          packingDetails: {
            packageType: packaging.packageType,
            weightKg: packaging.estimatedWeightKg,
            stationId: 'Packing Station 01'
          }
        };
      })
    );
    showToast(`Packing started at Station 01 by ${packerName}.`);
  };

  const completePacking = (orderId: string, packageType: PackageType, weightKg: number, stationId: string) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        return {
          ...order,
          status: 'QUALITY_CHECK',
          packingDetails: {
            packageType,
            weightKg,
            stationId,
            packedAt: new Date().toISOString()
          },
          qualityInspection: {
            status: 'PENDING',
            inspector: 'David Kim',
            checklist: {
              quantityVerified: false,
              conditionPassed: false,
              packagingPassed: false,
              barcodeVerified: false
            }
          }
        };
      })
    );
    showToast(`Order ${orderId} packed in ${packageType} (${weightKg} kg). Moved to Quality Check.`);
  };

  const reportPackingIssue = (orderId: string, issueType: string, notes: string) => {
    const order = orders.find((o) => o.id === orderId);
    const newExc: WarehouseException = {
      id: `EXC-${Date.now().toString().slice(-4)}`,
      exceptionNumber: `EXC-2026-${Math.floor(100 + Math.random() * 900)}`,
      type: issueType as any,
      orderId,
      orderNumber: order?.orderNumber || orderId,
      severity: 'HIGH',
      status: 'OPEN',
      createdAt: new Date().toISOString(),
      whatHappened: `Packing exception: ${issueType}. ${notes}`,
      whyHappened: 'Discrepancy identified during final package boxing and weigh-in.',
      nextStepRecommendation: 'Hold box at QA station and re-scan manifest barcode items.',
      availableDecisions: [
        {
          id: 'DEC-PACK-1',
          title: 'Re-scan and Correct Manifest',
          action: 'RESCAN_MANIFEST',
          reason: 'Correct packaging discrepancy before sealing container.',
          confidence: 95,
          recommended: true
        }
      ]
    };
    setExceptions((prev) => [newExc, ...prev]);
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: 'EXCEPTION', exceptionId: newExc.id } : o))
    );
    showToast(`Packing exception reported. Order ${order?.orderNumber} held for inspection.`);
  };

  // 4. Quality Check
  const passQualityCheck = (orderId: string, inspectorName = 'David Kim', notes = 'All inspection checks passed.') => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        return {
          ...order,
          status: 'READY_FOR_DISPATCH',
          qualityInspection: {
            status: 'PASSED',
            inspector: inspectorName,
            inspectedAt: new Date().toISOString(),
            checklist: {
              quantityVerified: true,
              conditionPassed: true,
              packagingPassed: true,
              barcodeVerified: true
            },
            notes
          },
          dispatchDetails: {
            carrier: 'FedEx Express Freight',
            trackingNumber: `TRK-${Math.floor(100000000 + Math.random() * 900000000)}`,
            status: 'Ready',
            estimatedDelivery: new Date(Date.now() + 24 * 3600 * 1000).toISOString()
          }
        };
      })
    );
    showToast(`Quality Check PASSED for Order ${orderId}. Staged for Carrier Dispatch.`);
  };

  const failQualityCheck = (orderId: string, inspectorName: string, reason: string, notes: string) => {
    const order = orders.find((o) => o.id === orderId);
    const newExc: WarehouseException = {
      id: `EXC-${Date.now().toString().slice(-4)}`,
      exceptionNumber: `EXC-2026-${Math.floor(100 + Math.random() * 900)}`,
      type: 'Quality Failure',
      orderId,
      orderNumber: order?.orderNumber || orderId,
      severity: 'CRITICAL',
      status: 'OPEN',
      createdAt: new Date().toISOString(),
      whatHappened: `Quality Inspection FAILED by ${inspectorName}. Reason: ${reason}`,
      whyHappened: notes || 'Packaging defect, barcode mismatch, or product condition failed threshold.',
      nextStepRecommendation: 'Reroute to rework workbench, replace damaged outer packaging, and re-certify.',
      availableDecisions: [
        {
          id: 'DEC-QC-1',
          title: 'Send to Rework Bench (2-min turnaround)',
          action: 'REWORK_QC',
          reason: 'Quick packaging correction resolves barcode and carton integrity.',
          confidence: 96,
          recommended: true
        },
        {
          id: 'DEC-QC-2',
          title: 'Reject and Re-Pick from Warehouse',
          action: 'REPICK_ORDER',
          reason: 'Pull fresh units from shelf if product itself is damaged.',
          confidence: 85,
          recommended: false
        }
      ]
    };

    setExceptions((prev) => [newExc, ...prev]);
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        return {
          ...o,
          status: 'EXCEPTION',
          exceptionId: newExc.id,
          qualityInspection: {
            status: 'FAILED',
            inspector: inspectorName,
            inspectedAt: new Date().toISOString(),
            checklist: {
              quantityVerified: true,
              conditionPassed: false,
              packagingPassed: false,
              barcodeVerified: false
            },
            notes: `${reason}: ${notes}`
          }
        };
      })
    );
    showToast(`Quality Check FAILED. Automated critical exception created.`);
  };

  // 5. Dispatch
  const dispatchOrder = (orderId: string, carrier: string, trackingNumber?: string) => {
    const trk = trackingNumber || `TRK-${Math.floor(100000000 + Math.random() * 900000000)}`;
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        return {
          ...order,
          status: 'DISPATCHED',
          dispatchDetails: {
            carrier,
            trackingNumber: trk,
            dispatchedAt: new Date().toISOString(),
            estimatedDelivery: new Date(Date.now() + 24 * 3600 * 1000).toISOString(),
            status: 'Dispatched'
          }
        };
      })
    );

    // Deduct stock from products inventory
    const targetOrder = orders.find((o) => o.id === orderId);
    if (targetOrder) {
      setProducts((prevProducts) =>
        prevProducts.map((prod) => {
          const orderItem = targetOrder.items.find((i) => i.productId === prod.id);
          if (orderItem) {
            const qtyDeducted = orderItem.quantityAllocated;
            const newAvail = Math.max(0, prod.availableStock - qtyDeducted);
            const newStatus = newAvail === 0 ? 'OUT_OF_STOCK' : newAvail <= prod.minStock ? 'LOW_STOCK' : 'HEALTHY';
            return {
              ...prod,
              availableStock: newAvail,
              status: newStatus
            };
          }
          return prod;
        })
      );
    }

    // Add success notification
    const newNotif: NotificationItem = {
      id: `NOTIF-${Date.now()}`,
      title: 'Order Dispatched Successfully',
      message: `Order ${targetOrder?.orderNumber || orderId} handed to ${carrier} (Tracking: ${trk}). Inventory updated.`,
      type: 'SUCCESS',
      timestamp: 'Just now',
      read: false,
      link: '/dispatch'
    };
    setNotifications((prev) => [newNotif, ...prev]);

    showToast(`Order ${targetOrder?.orderNumber || orderId} dispatched via ${carrier}. Tracking: ${trk}`);
  };

  // 6. Exceptions Resolution
  const resolveException = (exceptionId: string, decisionTitle: string, notes: string) => {
    setExceptions((prev) =>
      prev.map((exc) => {
        if (exc.id !== exceptionId) return exc;
        return {
          ...exc,
          status: 'RESOLVED',
          resolution: {
            resolvedAt: new Date().toISOString(),
            resolvedBy: 'Operations Lead',
            decisionTaken: decisionTitle,
            notes
          }
        };
      })
    );

    // If order was in EXCEPTION status, resume it to ALLOCATED or PICKING
    const targetExc = exceptions.find((e) => e.id === exceptionId);
    if (targetExc?.orderId) {
      setOrders((prev) =>
        prev.map((o) => {
          if (o.id !== targetExc.orderId) return o;
          return {
            ...o,
            status: 'ALLOCATED'
          };
        })
      );
    }
    showToast(`Exception ${targetExc?.exceptionNumber || exceptionId} resolved: ${decisionTitle}`);
  };

  const escalateException = (exceptionId: string) => {
    setExceptions((prev) =>
      prev.map((exc) => {
        if (exc.id !== exceptionId) return exc;
        return {
          ...exc,
          status: 'ESCALATED',
          severity: 'CRITICAL'
        };
      })
    );
    showToast(`Exception escalated to Logistics Director with highest severity.`);
  };

  // 7. Reorder Product
  const reorderProduct = (productId: string, quantity: number) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        return {
          ...p,
          availableStock: p.availableStock + quantity,
          status: 'HEALTHY'
        };
      })
    );
    const prod = products.find((p) => p.id === productId);
    showToast(`Replenishment PO executed for ${quantity} units of ${prod?.name || productId}. Inventory refreshed.`);
  };

  const adjustProductStock = (productId: string, deltaAvailable: number, deltaDamaged = 0) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        const newAvail = Math.max(0, p.availableStock + deltaAvailable);
        const newDamaged = Math.max(0, p.damagedStock + deltaDamaged);
        const newStatus = newAvail === 0 ? 'OUT_OF_STOCK' : newAvail <= p.minStock ? 'LOW_STOCK' : 'HEALTHY';
        return {
          ...p,
          availableStock: newAvail,
          damagedStock: newDamaged,
          status: newStatus
        };
      })
    );
    showToast(`Stock updated for product ${productId}.`);
  };

  const updateProduct = (productId: string, updatedFields: Partial<Product>) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        const merged: Product = {
          ...p,
          ...updatedFields,
          // Ensure image is updated if provided
          image: updatedFields.image !== undefined ? updatedFields.image : (updatedFields.imageUrl || p.image || p.imageUrl),
          imageUrl: updatedFields.imageUrl !== undefined ? updatedFields.imageUrl : (updatedFields.image || p.imageUrl || p.image)
        };
        if (merged.availableStock !== undefined) {
          merged.status =
            merged.availableStock === 0
              ? 'OUT_OF_STOCK'
              : merged.availableStock <= merged.minStock
              ? 'LOW_STOCK'
              : 'HEALTHY';
        }
        return merged;
      })
    );
    showToast(`Product "${updatedFields.name || productId}" updated successfully.`);
  };

  // 8. Create New Order (with automated priority engine evaluation)
  const createNewOrder = (newOrderData: Partial<Order> & { items: OrderItem[] }): Order => {
    const priorityBreakdown = DecisionEngine.calculatePriority(newOrderData, newOrderData.items, products);
    
    // Check stock availability
    let isShort = false;
    newOrderData.items.forEach((item) => {
      const prod = products.find((p) => p.id === item.productId);
      if (!prod || prod.availableStock < item.quantityRequested) {
        isShort = true;
      }
    });

    const newOrder: Order = {
      id: `ORD-${Date.now().toString().slice(-4)}`,
      orderNumber: `#${Math.floor(1055 + Math.random() * 900)}`,
      customerName: newOrderData.customerName || 'New Client Enterprise',
      customerTier: newOrderData.customerTier || 'Standard B2B',
      items: newOrderData.items.map((i) => ({
        ...i,
        quantityAllocated: 0,
        quantityPicked: 0
      })),
      priority: priorityBreakdown.level,
      priorityScore: priorityBreakdown.score,
      priorityReason: `${priorityBreakdown.factors.customerTier.description} • ${priorityBreakdown.factors.deliveryDeadline.description}`,
      status: isShort ? 'PARTIALLY_ALLOCATED' : 'CREATED',
      stockStatus: isShort ? 'Partially In Stock' : 'In Stock',
      createdAt: new Date().toISOString(),
      deliveryDeadline: newOrderData.deliveryDeadline || new Date(Date.now() + 12 * 3600 * 1000).toISOString(),
      notes: newOrderData.notes || 'Created via SmartWarehouse order entry.'
    };

    setOrders((prev) => [newOrder, ...prev]);

    // If shortage, automatically create an exception
    if (isShort) {
      const firstItem = newOrder.items[0];
      const prod = products.find((p) => p.id === firstItem?.productId);
      if (prod) {
        const substitutes = DecisionEngine.findSimilarProducts(prod, products);
        const shortageDetails = DecisionEngine.generateShortageRecommendation(newOrder, firstItem, prod, substitutes);
        
        const autoExc: WarehouseException = {
          id: `EXC-${Date.now().toString().slice(-4)}`,
          exceptionNumber: `EXC-2026-${Math.floor(100 + Math.random() * 900)}`,
          type: 'Stock Shortage',
          orderId: newOrder.id,
          orderNumber: newOrder.orderNumber,
          productId: prod.id,
          productName: prod.name,
          zone: prod.zone,
          severity: newOrder.priority === 'CRITICAL' ? 'CRITICAL' : 'HIGH',
          status: 'OPEN',
          createdAt: new Date().toISOString(),
          whatHappened: shortageDetails.whatHappened,
          whyHappened: shortageDetails.whyHappened,
          nextStepRecommendation: shortageDetails.nextStepRecommendation,
          availableDecisions: [
            {
              id: 'DEC-AUTO-1',
              title: substitutes[0] ? `Substitute with ${substitutes[0].name}` : 'Partial Allocation',
              action: substitutes[0] ? 'SUBSTITUTE_PARTIAL' : 'PARTIAL_ONLY',
              reason: substitutes[0] ? `${substitutes[0].similarity}% match with ${substitutes[0].stock} units available.` : 'Allocate available units now.',
              confidence: 94,
              recommended: true
            }
          ]
        };
        setExceptions((prev) => [autoExc, ...prev]);
        newOrder.exceptionId = autoExc.id;
      }
    }

    showToast(`Order ${newOrder.orderNumber} created! Calculated Priority: ${newOrder.priority} (${newOrder.priorityScore}/100)`);
    return newOrder;
  };

  // 9. Rebalance Pickers
  const rebalancePickers = (fromZone: string, toZone: string, count: number) => {
    setPickers((prev) => {
      let moved = 0;
      return prev.map((p) => {
        if (p.currentZone === fromZone && p.status === 'AVAILABLE' && moved < count) {
          moved++;
          return { ...p, currentZone: toZone as any };
        }
        return p;
      });
    });

    setZones((prev) =>
      prev.map((z) => {
        if (z.code === fromZone) {
          return { ...z, assignedStaff: Math.max(1, z.assignedStaff - count), workload: 'LOW', bottleneckScore: 20 };
        }
        if (z.code === toZone) {
          return { ...z, assignedStaff: z.assignedStaff + count, workload: 'MEDIUM', bottleneckScore: 40 };
        }
        return z;
      })
    );

    showToast(`Staff Rebalanced: Moved ${count} picker(s) from ${fromZone} to ${toZone}. Bottleneck resolved.`);
  };

  // 10. Notifications
  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    showToast('All notifications marked as read.');
  };

  // 11. Reset Data
  const resetToDefaultData = () => {
    setProducts(INITIAL_PRODUCTS);
    setOrders(INITIAL_ORDERS);
    setExceptions(INITIAL_EXCEPTIONS);
    setPickers(INITIAL_PICKERS);
    setZones(INITIAL_ZONES);
    setBottlenecks(INITIAL_BOTTLENECKS);
    setNotifications(INITIAL_NOTIFICATIONS);
    localStorage.clear();
    showToast('Warehouse database reset to realistic factory demo baseline.');
  };

  return (
    <WarehouseContext.Provider
      value={{
        products,
        orders,
        exceptions,
        pickers,
        zones,
        bottlenecks,
        notifications,
        currentWarehouse,
        setCurrentWarehouse,
        metrics,
        allocateOrder,
        startPicking,
        updatePickProgress,
        completePicking,
        reportPickingIssue,
        startPacking,
        completePacking,
        reportPackingIssue,
        passQualityCheck,
        failQualityCheck,
        dispatchOrder,
        resolveException,
        escalateException,
        reorderProduct,
        adjustProductStock,
        updateProduct,
        createNewOrder,
        rebalancePickers,
        markNotificationRead,
        markAllNotificationsRead,
        resetToDefaultData,
        toastMessage,
        clearToast,
        showToast,
        isCreateOrderOpen,
        initialOrderDraftItems,
        openCreateOrderModal,
        closeCreateOrderModal
      }}
    >
      {children}
    </WarehouseContext.Provider>
  );
};

export const useWarehouse = () => {
  const context = useContext(WarehouseContext);
  if (!context) {
    throw new Error('useWarehouse must be used within a WarehouseProvider');
  }
  return context;
};
