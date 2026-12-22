export type UserRole =
  | 'SUPER_ADMIN'
  | 'ADMIN'
  | 'INVENTORY_MANAGER'
  | 'ORDER_MANAGER'
  | 'FINANCE_MANAGER'
  | 'RESELLER_MANAGER'
  | 'RESELLER';

export type PricingTier = 'STANDARD' | 'PREMIUM' | 'VIP' | 'WHOLESALE';
export type ResellerTier = PricingTier;

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  phone?: string;
  status: 'ACTIVE' | 'SUSPENDED' | 'INACTIVE';
  resellerId?: string;
  permissions: string[];
  createdAt: string;
  lastLogin?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  productCount: number;
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
  logo?: string;
}

export interface ProductImage {
  id: string;
  url: string;
  isPrimary: boolean;
  altText?: string;
  storageKey?: string;
  fileSize?: number;
  originalUrl?: string;
  migratedAt?: string;
}

export interface Product {
  id: string;
  title: string;
  sku: string;
  slug: string;
  categoryId: string;
  categoryName?: string;
  brandId?: string;
  brandName?: string;
  shortDescription?: string;
  description?: string;
  images: ProductImage[];
  primaryImage?: string;
  stockStatus: 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK';
  stockQuantity: number;
  minStockThreshold: number;
  
  // Pricing Fields
  sellingPrice: number;       // Regular Retail Price (BDT)
  resellerPrice: number;      // Reseller Base Price (BDT)
  wholesalePrice?: number;    // Bulk Wholesale Price (BDT)
  discountPrice?: number;     // Sale/Promotional Price (BDT)

  // SENSITIVE ADMIN-ONLY FIELDS (Stripped by server for RESELLER role)
  costPrice?: number;         // Purchase / Manufacturing Cost (BDT)
  profit?: number;            // Calculated Selling Price - Cost Price (BDT)
  marginPercentage?: number;  // Profit Margin %
  supplier?: string;          // Supplier info
  internalNotes?: string;     // Internal private notes

  status: 'ACTIVE' | 'DRAFT' | 'ARCHIVED';
  createdAt: string;
  updatedAt: string;
}

export interface StockMovement {
  id: string;
  productId: string;
  productSku: string;
  productTitle: string;
  type: 'STOCK_IN' | 'STOCK_OUT' | 'ADJUSTMENT' | 'ORDER_FULFILLMENT' | 'ORDER_RETURN';
  previousStock: number;
  changeQuantity: number;
  newStock: number;
  reason: string;
  referenceId?: string;
  userId: string;
  userName: string;
  timestamp: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address: string;
  district: string;
  area: string;
  postalCode?: string;
  totalOrders: number;
  totalSpent: number;
  lastOrderDate?: string;
  notes?: string;
  createdAt: string;
}

export interface Reseller {
  id: string;
  userId: string;
  name: string;
  businessName: string;
  phone: string;
  email: string;
  address: string;
  district: string;
  status: 'ACTIVE' | 'PENDING' | 'SUSPENDED';
  pricingTier: PricingTier;
  totalOrders: number;
  totalSales: number;
  totalEarnings: number;
  commissionRate: number; // Percentage or fixed margin
  bankDetails?: {
    accountName: string;
    accountNumber: string;
    bankName: string;
    routingNumber?: string;
    bKashNumber?: string;
  };
  joinedDate: string;
}

export type OrderStatus =
  | 'DRAFT'
  | 'PENDING'
  | 'CONFIRMED'
  | 'PROCESSING'
  | 'PACKED'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'RETURNED';

export type PaymentStatus =
  | 'UNPAID'
  | 'COD'
  | 'PAID'
  | 'PARTIALLY_PAID'
  | 'REFUNDED';

export type PaymentMethod =
  | 'CASH_ON_DELIVERY'
  | 'BKASH'
  | 'NAGAD'
  | 'BANK_TRANSFER'
  | 'CARD';

export type CourierService =
  | 'STEADFAST'
  | 'PATHAO'
  | 'REDX'
  | 'PAPERFLY'
  | 'SUNDARBAN'
  | 'IN_HOUSE';

export interface OrderItem {
  id: string;
  productId: string;
  sku: string;
  title: string;
  image?: string;
  quantity: number;
  unitPrice: number;
  resellerPrice?: number;
  subtotal: number;
  
  // Sensitive Admin-only
  costPrice?: number;
  itemProfit?: number;
}

export interface Shipment {
  id: string;
  courier: CourierService;
  trackingNumber: string;
  shippingCharge: number;
  status: 'PENDING' | 'IN_TRANSIT' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'FAILED' | 'RETURNED';
  estimatedDelivery?: string;
  shippedAt?: string;
  deliveredAt?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  customerDistrict: string;
  customerArea: string;
  
  // Reseller relationship
  isResellerOrder: boolean;
  resellerId?: string;
  resellerName?: string;
  resellerEarning?: number;

  items: OrderItem[];
  itemCount: number;
  subtotal: number;
  discount: number;
  shippingFee: number;
  totalAmount: number;

  // SENSITIVE ADMIN-ONLY FIELDS (Stripped by server for RESELLER role)
  totalCost?: number;
  totalProfit?: number;

  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  shipment?: Shipment;

  customerNotes?: string;
  internalNotes?: string; // Admin-only

  createdAt: string;
  updatedAt: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: string;
  entity: 'PRODUCT' | 'ORDER' | 'INVENTORY' | 'RESELLER' | 'CUSTOMER' | 'SETTINGS' | 'SYSTEM';
  entityId: string;
  entityName?: string;
  oldValue?: Record<string, any>;
  newValue?: Record<string, any>;
  ipAddress?: string;
  timestamp: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'LOW_STOCK' | 'OUT_OF_STOCK' | 'NEW_ORDER' | 'ORDER_STATUS' | 'RESELLER_SIGNUP' | 'IMPORT_COMPLETE' | 'INFO';
  read: boolean;
  link?: string;
  createdAt: string;
}

export interface ImportValidationResult {
  totalRows: number;
  validRows: number;
  invalidRows: number;
  errors: {
    row: number;
    sku?: string;
    title?: string;
    field: string;
    message: string;
    value?: any;
  }[];
  previewData: any[];
}

export interface SystemSettings {
  companyName: string;
  tagline: string;
  logoUrl: string;
  currency: string;
  currencySymbol: string;
  timezone: string;
  supportPhone: string;
  supportEmail: string;
  
  // Inventory Settings
  defaultLowStockThreshold: number;
  allowNegativeInventory: boolean;
  autoAlertOnLowStock: boolean;

  // Order & Courier
  defaultOrderStatus: OrderStatus;
  defaultPaymentMethod: PaymentMethod;
  defaultInsideDhakaDeliveryFee: number;
  defaultOutsideDhakaDeliveryFee: number;
  courierApiKeyConfigured: boolean;

  // Reseller Rules
  defaultResellerTier: PricingTier;
  autoApproveResellers: boolean;
  defaultCommissionPercentage: number;

  // Storage
  storageProvider: 'cloudflare_r2' | 'aws_s3' | 'supabase_storage' | 'local_cdn';
  cdnBaseUrl: string;
}
