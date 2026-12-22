import {
  User,
  Category,
  Brand,
  Product,
  Customer,
  Reseller,
  Order,
  StockMovement,
  AuditLog,
  AppNotification,
  SystemSettings
} from '../src/types.js';

export const INITIAL_SETTINGS: SystemSettings = {
  companyName: "NexOps Commerce Ltd.",
  tagline: "Enterprise Commerce Operations & Reseller Engine",
  logoUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=200&auto=format&fit=crop&q=80",
  currency: "BDT",
  currencySymbol: "৳",
  timezone: "Asia/Dhaka",
  supportPhone: "+880 1711-234567",
  supportEmail: "ops@nexops.com.bd",
  defaultLowStockThreshold: 10,
  allowNegativeInventory: false,
  autoAlertOnLowStock: true,
  defaultOrderStatus: "CONFIRMED",
  defaultPaymentMethod: "CASH_ON_DELIVERY",
  defaultInsideDhakaDeliveryFee: 70,
  defaultOutsideDhakaDeliveryFee: 130,
  courierApiKeyConfigured: true,
  defaultResellerTier: "STANDARD",
  autoApproveResellers: false,
  defaultCommissionPercentage: 15,
  storageProvider: "cloudflare_r2",
  cdnBaseUrl: "https://cdn.nexops.example.com"
};

export const INITIAL_USERS: User[] = [
  {
    id: "usr-1",
    name: "John Rahman (Super Admin)",
    email: "admin@nexops.com",
    role: "SUPER_ADMIN",
    phone: "+8801700000001",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80",
    status: "ACTIVE",
    permissions: ["*"],
    createdAt: "2026-01-10T10:00:00.000Z",
    lastLogin: "2026-08-25T09:40:00.000Z"
  },
  {
    id: "usr-2",
    name: "Tariqul Islam",
    email: "inventory@nexops.com",
    role: "INVENTORY_MANAGER",
    phone: "+8801700000002",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    status: "ACTIVE",
    permissions: ["inventory.view", "inventory.edit", "products.view", "stock.movement"],
    createdAt: "2026-01-15T11:00:00.000Z",
    lastLogin: "2026-08-25T08:15:00.000Z"
  },
  {
    id: "usr-3",
    name: "Farhana Akter",
    email: "orders@nexops.com",
    role: "ORDER_MANAGER",
    phone: "+8801700000003",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    status: "ACTIVE",
    permissions: ["orders.view", "orders.create", "orders.edit", "orders.ship", "customers.view"],
    createdAt: "2026-01-20T12:00:00.000Z",
    lastLogin: "2026-08-25T09:10:00.000Z"
  },
  {
    id: "usr-4",
    name: "Anika Chowdhury",
    email: "finance@nexops.com",
    role: "FINANCE_MANAGER",
    phone: "+8801700000004",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    status: "ACTIVE",
    permissions: ["finance.view", "profit.view", "reports.view", "orders.view", "resellers.view"],
    createdAt: "2026-02-01T09:00:00.000Z",
    lastLogin: "2026-08-25T07:50:00.000Z"
  },
  {
    id: "usr-5",
    name: "Samir Al-Mahmud",
    email: "resellers@nexops.com",
    role: "RESELLER_MANAGER",
    phone: "+8801700000005",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    status: "ACTIVE",
    permissions: ["resellers.view", "resellers.create", "resellers.edit", "resellers.tier"],
    createdAt: "2026-02-10T14:00:00.000Z",
    lastLogin: "2026-08-25T09:25:00.000Z"
  },
  {
    id: "usr-6",
    name: "Abdur Rahim (Dhaka Mart)",
    email: "rahim.partner@dhakamart.bd",
    role: "RESELLER",
    phone: "+8801819234567",
    avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80",
    status: "ACTIVE",
    resellerId: "res-1",
    permissions: ["reseller.dashboard", "reseller.orders", "reseller.catalog", "reseller.earnings"],
    createdAt: "2026-02-15T15:30:00.000Z",
    lastLogin: "2026-08-25T09:30:00.000Z"
  },
  {
    id: "usr-7",
    name: "Nila Sultana (Boutique Chittagong)",
    email: "nila.boutique@ctgshop.bd",
    role: "RESELLER",
    phone: "+8801822334455",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
    status: "ACTIVE",
    resellerId: "res-2",
    permissions: ["reseller.dashboard", "reseller.orders", "reseller.catalog", "reseller.earnings"],
    createdAt: "2026-03-01T10:00:00.000Z",
    lastLogin: "2026-08-24T18:00:00.000Z"
  }
];

export const INITIAL_CATEGORIES: Category[] = [
  { id: "cat-1", name: "Smart Electronics & Audio", slug: "smart-electronics", description: "Wireless earbuds, smartwatches, fast chargers & accessories", productCount: 5 },
  { id: "cat-2", name: "Fashion & Leather Goods", slug: "fashion-leather", description: "Genuine leather wallets, belts, stylish backpacks & bags", productCount: 4 },
  { id: "cat-3", name: "Home & Kitchen Appliances", slug: "home-kitchen", description: "Modern kitchen gadgets, portable blenders, air fryers", productCount: 3 },
  { id: "cat-4", name: "Personal Care & Beauty", slug: "beauty-grooming", description: "Grooming trimmers, ionic hair stylers, skincare gadgets", productCount: 3 },
  { id: "cat-5", name: "Mobile Accessories & Gadgets", slug: "mobile-gadgets", description: "Magnetic powerbanks, wireless charging stands, car mounts", productCount: 3 }
];

export const INITIAL_BRANDS: Brand[] = [
  { id: "br-1", name: "Anker Soundcore", slug: "anker-soundcore" },
  { id: "br-2", name: "Apex Craft Leather", slug: "apex-craft" },
  { id: "br-3", name: "Xiaomi Ecosystem", slug: "xiaomi" },
  { id: "br-4", name: "Baseus Tech", slug: "baseus" },
  { id: "br-5", name: "Remax Bangladesh", slug: "remax" },
  { id: "br-6", name: "Philips Home", slug: "philips" }
];

export const INITIAL_RESELLERS: Reseller[] = [
  {
    id: "res-1",
    userId: "usr-6",
    name: "Abdur Rahim",
    businessName: "Dhaka Mart Online Hub",
    phone: "+8801819234567",
    email: "rahim.partner@dhakamart.bd",
    address: "House 42, Road 11, Banani",
    district: "Dhaka",
    status: "ACTIVE",
    pricingTier: "VIP",
    totalOrders: 148,
    totalSales: 215400,
    totalEarnings: 38250,
    commissionRate: 18,
    bankDetails: {
      accountName: "Dhaka Mart Enterprise",
      accountNumber: "2050123456789",
      bankName: "Islami Bank Bangladesh Ltd.",
      routingNumber: "125271890",
      bKashNumber: "+8801819234567"
    },
    joinedDate: "2026-02-15T15:30:00.000Z"
  },
  {
    id: "res-2",
    userId: "usr-7",
    name: "Nila Sultana",
    businessName: "Boutique Chittagong & Gadgets",
    phone: "+8801822334455",
    email: "nila.boutique@ctgshop.bd",
    address: "GEC Circle, Nasirabad",
    district: "Chittagong",
    status: "ACTIVE",
    pricingTier: "STANDARD",
    totalOrders: 64,
    totalSales: 89600,
    totalEarnings: 13440,
    commissionRate: 15,
    bankDetails: {
      accountName: "Nila Sultana",
      accountNumber: "1102987654321",
      bankName: "BRAC Bank Ltd.",
      bKashNumber: "+8801822334455"
    },
    joinedDate: "2026-03-01T10:00:00.000Z"
  },
  {
    id: "res-3",
    userId: "usr-temp-3",
    name: "Tanvir Ahmed",
    businessName: "Sylhet Tech Resellers",
    phone: "+8801711998877",
    email: "tanvir.tech@sylhet.bd",
    address: "Zindabazar Plaza, Level 3",
    district: "Sylhet",
    status: "ACTIVE",
    pricingTier: "PREMIUM",
    totalOrders: 32,
    totalSales: 48900,
    totalEarnings: 7800,
    commissionRate: 16,
    joinedDate: "2026-04-12T11:20:00.000Z"
  }
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: "prod-1",
    title: "Anker Soundcore Space One ANC Wireless Headphones",
    sku: "SKU-ANK-SP1",
    slug: "anker-soundcore-space-one-anc",
    categoryId: "cat-1",
    categoryName: "Smart Electronics & Audio",
    brandId: "br-1",
    brandName: "Anker Soundcore",
    shortDescription: "Active Noise Cancelling Bluetooth 5.3 headphones with 2X voice reduction and 40h battery.",
    description: "Equipped with adaptive active noise cancellation, high-resolution wireless audio (LDAC certified), and ultra-soft protein leather earcups. Built-in fast charging gives 4 hours of playtime in just 5 minutes.",
    images: [
      {
        id: "img-1",
        url: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80",
        isPrimary: true,
        storageKey: "products/SKU-ANK-SP1/anker-soundcore-primary.webp",
        originalUrl: "https://cdn.othercompany.com/external-anker-headphones.jpg",
        migratedAt: "2026-02-01T09:00:00.000Z"
      },
      {
        id: "img-1b",
        url: "https://images.unsplash.com/photo-1484704849700-f032a568e944?w=800&auto=format&fit=crop&q=80",
        isPrimary: false,
        storageKey: "products/SKU-ANK-SP1/anker-angle-view.webp"
      }
    ],
    primaryImage: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80",
    stockStatus: "IN_STOCK",
    stockQuantity: 45,
    minStockThreshold: 8,
    sellingPrice: 8499,
    resellerPrice: 7200,
    wholesalePrice: 6800,
    discountPrice: 7999,
    costPrice: 5400,
    profit: 3099,
    marginPercentage: 36.46,
    supplier: "Anker Global Distributor (Shenzhen Tech Hub)",
    internalNotes: "Highest grossing audio item. Guaranteed warranty claim turnaround within 48h.",
    status: "ACTIVE",
    createdAt: "2026-01-12T10:00:00.000Z",
    updatedAt: "2026-08-20T14:10:00.000Z"
  },
  {
    id: "prod-2",
    title: "Apex Genuine Full-Grain Executive Leather Wallet",
    sku: "SKU-APX-WLT-BLK",
    slug: "apex-executive-leather-wallet",
    categoryId: "cat-2",
    categoryName: "Fashion & Leather Goods",
    brandId: "br-2",
    brandName: "Apex Craft Leather",
    shortDescription: "Handcrafted Bangladeshi full-grain cowhide leather bifold with RFID blocking protection.",
    description: "Designed for elegance and longevity. Features 8 card slots, 2 currency compartments, and quick-access ID flip. Comes in an embossed gift wooden box.",
    images: [
      {
        id: "img-2",
        url: "https://images.unsplash.com/photo-1627123424574-724758594e93?w=800&auto=format&fit=crop&q=80",
        isPrimary: true,
        storageKey: "products/SKU-APX-WLT-BLK/apex-wallet-leather.webp"
      }
    ],
    primaryImage: "https://images.unsplash.com/photo-1627123424574-724758594e93?w=800&auto=format&fit=crop&q=80",
    stockStatus: "IN_STOCK",
    stockQuantity: 82,
    minStockThreshold: 15,
    sellingPrice: 1650,
    resellerPrice: 1250,
    wholesalePrice: 1100,
    costPrice: 780,
    profit: 870,
    marginPercentage: 52.72,
    supplier: "Apex Leather Works Tannery Hazaribagh/Savar",
    internalNotes: "High-margin reseller favorite. Excellent package unboxing appeal.",
    status: "ACTIVE",
    createdAt: "2026-01-15T11:00:00.000Z",
    updatedAt: "2026-08-18T16:00:00.000Z"
  },
  {
    id: "prod-3",
    title: "Baseus Blade 100W Ultra-Thin Fast Power Bank 20000mAh",
    sku: "SKU-BAS-BLD100",
    slug: "baseus-blade-100w-powerbank",
    categoryId: "cat-5",
    categoryName: "Mobile Accessories & Gadgets",
    brandId: "br-4",
    brandName: "Baseus Tech",
    shortDescription: "Ultra-slim 18mm power bank capable of charging laptops, MacBooks, and smartphones simultaneously.",
    description: "Features dual USB-C (100W PD) and dual USB-A ports with smart LED digital status display showing real-time charging wattage and remaining time.",
    images: [
      {
        id: "img-3",
        url: "https://images.unsplash.com/photo-1609592426815-e41f92e0df40?w=800&auto=format&fit=crop&q=80",
        isPrimary: true,
        storageKey: "products/SKU-BAS-BLD100/baseus-powerbank-100w.webp"
      }
    ],
    primaryImage: "https://images.unsplash.com/photo-1609592426815-e41f92e0df40?w=800&auto=format&fit=crop&q=80",
    stockStatus: "LOW_STOCK",
    stockQuantity: 6,
    minStockThreshold: 10,
    sellingPrice: 6200,
    resellerPrice: 5350,
    wholesalePrice: 4950,
    costPrice: 3800,
    profit: 2400,
    marginPercentage: 38.71,
    supplier: "Baseus Official BD Importer",
    internalNotes: "Re-order of 50 units already dispatched from Guangzhou port.",
    status: "ACTIVE",
    createdAt: "2026-02-01T08:00:00.000Z",
    updatedAt: "2026-08-24T19:00:00.000Z"
  },
  {
    id: "prod-4",
    title: "Xiaomi Smart Air Fryer 6.5L with Dual Heating Elements",
    sku: "SKU-XIA-AF65",
    slug: "xiaomi-smart-air-fryer-65l",
    categoryId: "cat-3",
    categoryName: "Home & Kitchen Appliances",
    brandId: "br-3",
    brandName: "Xiaomi Ecosystem",
    shortDescription: "Smart App controlled 1800W oil-free air fryer with 360 convection baking and transparent window.",
    description: "40°C to 220°C wide temperature range for defrosting, fermenting, baking, and crispy roasting. Connects to Mi Home App with over 100 cloud recipes.",
    images: [
      {
        id: "img-4",
        url: "https://images.unsplash.com/photo-1586208958839-06c17cacdf08?w=800&auto=format&fit=crop&q=80",
        isPrimary: true,
        storageKey: "products/SKU-XIA-AF65/xiaomi-air-fryer.webp"
      }
    ],
    primaryImage: "https://images.unsplash.com/photo-1586208958839-06c17cacdf08?w=800&auto=format&fit=crop&q=80",
    stockStatus: "IN_STOCK",
    stockQuantity: 28,
    minStockThreshold: 5,
    sellingPrice: 11500,
    resellerPrice: 9900,
    wholesalePrice: 9200,
    costPrice: 7500,
    profit: 4000,
    marginPercentage: 34.78,
    supplier: "Smart Tech BD Importers",
    internalNotes: "Very popular wedding and Eid gift item. High reseller cart conversions.",
    status: "ACTIVE",
    createdAt: "2026-02-10T12:00:00.000Z",
    updatedAt: "2026-08-22T10:00:00.000Z"
  },
  {
    id: "prod-5",
    title: "Remax Pro Ceramic Ionic Hair Styler & Straightener Brush",
    sku: "SKU-RMX-HS90",
    slug: "remax-pro-ionic-hair-styler",
    categoryId: "cat-4",
    categoryName: "Personal Care & Beauty",
    brandId: "br-5",
    brandName: "Remax Bangladesh",
    shortDescription: "Negative ion heating comb with anti-scald silicone teeth for 30-second salon styling at home.",
    description: "3D ceramic heating technology maintains constant temperature preventing heat damage. 5 heat modes suitable for all hair textures.",
    images: [
      {
        id: "img-5",
        url: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=800&auto=format&fit=crop&q=80",
        isPrimary: true,
        storageKey: "products/SKU-RMX-HS90/remax-hair-styler.webp"
      }
    ],
    primaryImage: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=800&auto=format&fit=crop&q=80",
    stockStatus: "IN_STOCK",
    stockQuantity: 95,
    minStockThreshold: 12,
    sellingPrice: 2200,
    resellerPrice: 1650,
    wholesalePrice: 1450,
    discountPrice: 1950,
    costPrice: 980,
    profit: 1220,
    marginPercentage: 55.45,
    supplier: "Remax Bangladesh Direct Agent",
    internalNotes: "Best selling item on Facebook live streams & reseller micro-shops.",
    status: "ACTIVE",
    createdAt: "2026-02-18T14:00:00.000Z",
    updatedAt: "2026-08-23T11:00:00.000Z"
  },
  {
    id: "prod-6",
    title: "Philips Multigroom Series 7000 14-in-1 Face, Head & Body",
    sku: "SKU-PHL-MG70",
    slug: "philips-multigroom-series-7000",
    categoryId: "cat-4",
    categoryName: "Personal Care & Beauty",
    brandId: "br-6",
    brandName: "Philips Home",
    shortDescription: "DualCut self-sharpening titanium blade trimmer with 120-minute cordless runtime and waterproof build.",
    description: "Includes 14 reinforced cutting guards for precision beard lines, body grooming, and hair clipping. 100% showerproof with textured rubber grip.",
    images: [
      {
        id: "img-6",
        url: "https://images.unsplash.com/photo-1621607512214-68297480165e?w=800&auto=format&fit=crop&q=80",
        isPrimary: true,
        storageKey: "products/SKU-PHL-MG70/philips-groomer.webp"
      }
    ],
    primaryImage: "https://images.unsplash.com/photo-1621607512214-68297480165e?w=800&auto=format&fit=crop&q=80",
    stockStatus: "OUT_OF_STOCK",
    stockQuantity: 0,
    minStockThreshold: 10,
    sellingPrice: 5800,
    resellerPrice: 4900,
    wholesalePrice: 4600,
    costPrice: 3500,
    profit: 2300,
    marginPercentage: 39.65,
    supplier: "Philips India & Middle East Hub",
    internalNotes: "Awaiting container clearance at Chittagong customs port.",
    status: "ACTIVE",
    createdAt: "2026-02-20T16:00:00.000Z",
    updatedAt: "2026-08-25T01:00:00.000Z"
  },
  {
    id: "prod-7",
    title: "Baseus MagPro Magnetic Qi2 Wireless Car Mount Charger 15W",
    sku: "SKU-BAS-MAG15",
    slug: "baseus-magpro-magnetic-wireless-car-mount",
    categoryId: "cat-5",
    categoryName: "Mobile Accessories & Gadgets",
    brandId: "br-4",
    brandName: "Baseus Tech",
    shortDescription: "MagSafe & Qi2 certified rapid wireless automotive air-vent and dashboard charger.",
    description: "Features 16 high-grade N52 neodymium magnets for ultra-strong hold over bumpy roads. Auto-clamping ventilation ring keeps phone cool during fast navigation.",
    images: [
      {
        id: "img-7",
        url: "https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?w=800&auto=format&fit=crop&q=80",
        isPrimary: true,
        storageKey: "products/SKU-BAS-MAG15/baseus-carmount.webp"
      }
    ],
    primaryImage: "https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?w=800&auto=format&fit=crop&q=80",
    stockStatus: "IN_STOCK",
    stockQuantity: 34,
    minStockThreshold: 8,
    sellingPrice: 2850,
    resellerPrice: 2250,
    wholesalePrice: 2000,
    costPrice: 1400,
    profit: 1450,
    marginPercentage: 50.88,
    supplier: "Baseus Official BD",
    internalNotes: "Strong cross-sell with phone accessories.",
    status: "ACTIVE",
    createdAt: "2026-03-01T10:00:00.000Z",
    updatedAt: "2026-08-21T09:00:00.000Z"
  }
];

export const INITIAL_CUSTOMERS: Customer[] = [
  {
    id: "cust-1",
    name: "Dr. Mahbubul Alam",
    phone: "+8801712345678",
    email: "dr.mahbub@gmail.com",
    address: "House 12, Road 7/A, Dhanmondi",
    district: "Dhaka",
    area: "Dhanmondi R/A",
    postalCode: "1209",
    totalOrders: 6,
    totalSpent: 38400,
    lastOrderDate: "2026-08-24T14:30:00.000Z",
    notes: "VIP Customer. Always prefers morning delivery.",
    createdAt: "2026-01-20T10:00:00.000Z"
  },
  {
    id: "cust-2",
    name: "Nusrat Jahan Shanta",
    phone: "+8801815678901",
    email: "nusrat.jahan@yahoo.com",
    address: "Flat 4B, Green Heritage, O.R. Nizam Road",
    district: "Chittagong",
    area: "Nasirabad",
    postalCode: "4000",
    totalOrders: 3,
    totalSpent: 16750,
    lastOrderDate: "2026-08-23T11:00:00.000Z",
    notes: "Reseller referred order from Boutique Chittagong.",
    createdAt: "2026-02-12T14:00:00.000Z"
  },
  {
    id: "cust-3",
    name: "Kazi Ashiqur Rahman",
    phone: "+8801912987654",
    email: "ashiq.kazi@outlook.com",
    address: "Sector 11, Road 20, House 5",
    district: "Dhaka",
    area: "Uttara",
    postalCode: "1230",
    totalOrders: 4,
    totalSpent: 22900,
    lastOrderDate: "2026-08-25T08:15:00.000Z",
    createdAt: "2026-03-05T09:00:00.000Z"
  },
  {
    id: "cust-4",
    name: "Syeda Sadia Afreen",
    phone: "+8801733445566",
    email: "sadia.afreen@live.com",
    address: "Shahjalal Upashohor, Block E, Road 3",
    district: "Sylhet",
    area: "Upashohor",
    postalCode: "3100",
    totalOrders: 2,
    totalSpent: 13700,
    lastOrderDate: "2026-08-21T16:00:00.000Z",
    createdAt: "2026-04-10T12:00:00.000Z"
  }
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: "ord-1001",
    orderNumber: "ORD-2608-1001",
    customerId: "cust-1",
    customerName: "Dr. Mahbubul Alam",
    customerPhone: "+8801712345678",
    customerAddress: "House 12, Road 7/A, Dhanmondi",
    customerDistrict: "Dhaka",
    customerArea: "Dhanmondi R/A",
    isResellerOrder: false,
    items: [
      {
        id: "item-1",
        productId: "prod-1",
        sku: "SKU-ANK-SP1",
        title: "Anker Soundcore Space One ANC Wireless Headphones",
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80",
        quantity: 1,
        unitPrice: 8499,
        subtotal: 8499,
        costPrice: 5400,
        itemProfit: 3099
      },
      {
        id: "item-2",
        productId: "prod-2",
        sku: "SKU-APX-WLT-BLK",
        title: "Apex Genuine Full-Grain Executive Leather Wallet",
        image: "https://images.unsplash.com/photo-1627123424574-724758594e93?w=800&auto=format&fit=crop&q=80",
        quantity: 1,
        unitPrice: 1650,
        subtotal: 1650,
        costPrice: 780,
        itemProfit: 870
      }
    ],
    itemCount: 2,
    subtotal: 10149,
    discount: 149,
    shippingFee: 70,
    totalAmount: 10070,
    totalCost: 6180,
    totalProfit: 3890,
    orderStatus: "DELIVERED",
    paymentStatus: "PAID",
    paymentMethod: "CASH_ON_DELIVERY",
    shipment: {
      id: "shp-1001",
      courier: "STEADFAST",
      trackingNumber: "SF-8899201",
      shippingCharge: 70,
      status: "DELIVERED",
      shippedAt: "2026-08-23T14:00:00.000Z",
      deliveredAt: "2026-08-24T16:20:00.000Z"
    },
    customerNotes: "Please call 30 mins before arrival.",
    internalNotes: "Payment collected and settled by Steadfast.",
    createdAt: "2026-08-23T10:00:00.000Z",
    updatedAt: "2026-08-24T16:20:00.000Z"
  },
  {
    id: "ord-1002",
    orderNumber: "ORD-2608-1002",
    customerId: "cust-2",
    customerName: "Nusrat Jahan Shanta",
    customerPhone: "+8801815678901",
    customerAddress: "Flat 4B, Green Heritage, O.R. Nizam Road",
    customerDistrict: "Chittagong",
    customerArea: "Nasirabad",
    isResellerOrder: true,
    resellerId: "res-2",
    resellerName: "Boutique Chittagong & Gadgets",
    resellerEarning: 550,
    items: [
      {
        id: "item-3",
        productId: "prod-5",
        sku: "SKU-RMX-HS90",
        title: "Remax Pro Ceramic Ionic Hair Styler & Straightener Brush",
        image: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=800&auto=format&fit=crop&q=80",
        quantity: 1,
        unitPrice: 2200,
        resellerPrice: 1650,
        subtotal: 2200,
        costPrice: 980,
        itemProfit: 670 // Admin profit after reseller earning
      }
    ],
    itemCount: 1,
    subtotal: 2200,
    discount: 0,
    shippingFee: 130,
    totalAmount: 2330,
    totalCost: 980,
    totalProfit: 670,
    orderStatus: "SHIPPED",
    paymentStatus: "COD",
    paymentMethod: "CASH_ON_DELIVERY",
    shipment: {
      id: "shp-1002",
      courier: "PATHAO",
      trackingNumber: "PT-904123",
      shippingCharge: 130,
      status: "IN_TRANSIT",
      estimatedDelivery: "2026-08-26",
      shippedAt: "2026-08-24T18:00:00.000Z"
    },
    customerNotes: "Deliver after 4 PM please.",
    createdAt: "2026-08-24T11:30:00.000Z",
    updatedAt: "2026-08-24T18:00:00.000Z"
  },
  {
    id: "ord-1003",
    orderNumber: "ORD-2608-1003",
    customerId: "cust-3",
    customerName: "Kazi Ashiqur Rahman",
    customerPhone: "+8801912987654",
    customerAddress: "Sector 11, Road 20, House 5",
    customerDistrict: "Dhaka",
    customerArea: "Uttara",
    isResellerOrder: true,
    resellerId: "res-1",
    resellerName: "Dhaka Mart Online Hub",
    resellerEarning: 1600,
    items: [
      {
        id: "item-4",
        productId: "prod-4",
        sku: "SKU-XIA-AF65",
        title: "Xiaomi Smart Air Fryer 6.5L with Dual Heating Elements",
        image: "https://images.unsplash.com/photo-1586208958839-06c17cacdf08?w=800&auto=format&fit=crop&q=80",
        quantity: 1,
        unitPrice: 11500,
        resellerPrice: 9900,
        subtotal: 11500,
        costPrice: 7500,
        itemProfit: 2400
      }
    ],
    itemCount: 1,
    subtotal: 11500,
    discount: 0,
    shippingFee: 70,
    totalAmount: 11570,
    totalCost: 7500,
    totalProfit: 2400,
    orderStatus: "PROCESSING",
    paymentStatus: "PAID",
    paymentMethod: "BKASH",
    shipment: {
      id: "shp-1003",
      courier: "STEADFAST",
      trackingNumber: "SF-9912044",
      shippingCharge: 70,
      status: "PENDING"
    },
    customerNotes: "bKash TrxID: 9HB7X198A2 verified.",
    createdAt: "2026-08-25T08:15:00.000Z",
    updatedAt: "2026-08-25T08:30:00.000Z"
  }
];

export const INITIAL_STOCK_MOVEMENTS: StockMovement[] = [
  {
    id: "mv-1",
    productId: "prod-1",
    productSku: "SKU-ANK-SP1",
    productTitle: "Anker Soundcore Space One ANC Wireless Headphones",
    type: "STOCK_IN",
    previousStock: 0,
    changeQuantity: 50,
    newStock: 50,
    reason: "Initial import batch purchase #PO-2026-01",
    referenceId: "PO-2026-01",
    userId: "usr-2",
    userName: "Tariqul Islam",
    timestamp: "2026-01-12T10:00:00.000Z"
  },
  {
    id: "mv-2",
    productId: "prod-1",
    productSku: "SKU-ANK-SP1",
    productTitle: "Anker Soundcore Space One ANC Wireless Headphones",
    type: "ORDER_FULFILLMENT",
    previousStock: 50,
    changeQuantity: -1,
    newStock: 49,
    reason: "Order fulfilled ORD-2608-1001",
    referenceId: "ORD-2608-1001",
    userId: "usr-3",
    userName: "Farhana Akter",
    timestamp: "2026-08-23T14:00:00.000Z"
  },
  {
    id: "mv-3",
    productId: "prod-3",
    productSku: "SKU-BAS-BLD100",
    productTitle: "Baseus Blade 100W Ultra-Thin Fast Power Bank 20000mAh",
    type: "ADJUSTMENT",
    previousStock: 8,
    changeQuantity: -2,
    newStock: 6,
    reason: "Damaged packaging in warehouse transit",
    userId: "usr-2",
    userName: "Tariqul Islam",
    timestamp: "2026-08-24T17:00:00.000Z"
  }
];

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: "log-1",
    userId: "usr-1",
    userName: "John Rahman (Super Admin)",
    userRole: "SUPER_ADMIN",
    action: "UPDATE_PRICING",
    entity: "PRODUCT",
    entityId: "prod-1",
    entityName: "Anker Soundcore Space One ANC",
    oldValue: { sellingPrice: 8999, resellerPrice: 7500 },
    newValue: { sellingPrice: 8499, resellerPrice: 7200 },
    ipAddress: "103.145.12.8",
    timestamp: "2026-08-20T14:10:00.000Z"
  },
  {
    id: "log-2",
    userId: "usr-5",
    userName: "Samir Al-Mahmud",
    userRole: "RESELLER_MANAGER",
    action: "UPGRADE_TIER",
    entity: "RESELLER",
    entityId: "res-1",
    entityName: "Dhaka Mart Online Hub",
    oldValue: { pricingTier: "STANDARD", commissionRate: 15 },
    newValue: { pricingTier: "VIP", commissionRate: 18 },
    ipAddress: "103.145.12.9",
    timestamp: "2026-08-21T11:00:00.000Z"
  },
  {
    id: "log-3",
    userId: "usr-3",
    userName: "Farhana Akter",
    userRole: "ORDER_MANAGER",
    action: "UPDATE_STATUS",
    entity: "ORDER",
    entityId: "ord-1001",
    entityName: "ORD-2608-1001",
    oldValue: { orderStatus: "SHIPPED" },
    newValue: { orderStatus: "DELIVERED" },
    ipAddress: "103.145.12.14",
    timestamp: "2026-08-24T16:20:00.000Z"
  }
];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: "notif-1",
    title: "Low Stock Alert: Baseus 100W Blade",
    message: "Baseus Blade 100W (SKU-BAS-BLD100) is down to 6 units (Threshold: 10). Re-order recommended.",
    type: "LOW_STOCK",
    read: false,
    link: "/admin/inventory",
    createdAt: "2026-08-24T17:00:00.000Z"
  },
  {
    id: "notif-2",
    title: "Out of Stock: Philips Multigroom 7000",
    message: "Philips Multigroom 7000 (SKU-PHL-MG70) reached 0 units.",
    type: "OUT_OF_STOCK",
    read: false,
    link: "/admin/inventory",
    createdAt: "2026-08-25T01:00:00.000Z"
  },
  {
    id: "notif-3",
    title: "New Reseller Order #ORD-2608-1003",
    message: "Dhaka Mart placed an order for Xiaomi Smart Air Fryer (৳11,570). Paid via bKash.",
    type: "NEW_ORDER",
    read: true,
    link: "/admin/orders",
    createdAt: "2026-08-25T08:15:00.000Z"
  }
];
