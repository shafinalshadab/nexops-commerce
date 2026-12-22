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
  SystemSettings,
  UserRole,
  ImportValidationResult
} from '../src/types.js';
import {
  INITIAL_SETTINGS,
  INITIAL_USERS,
  INITIAL_CATEGORIES,
  INITIAL_BRANDS,
  INITIAL_RESELLERS,
  INITIAL_PRODUCTS,
  INITIAL_CUSTOMERS,
  INITIAL_ORDERS,
  INITIAL_STOCK_MOVEMENTS,
  INITIAL_AUDIT_LOGS,
  INITIAL_NOTIFICATIONS
} from './seedData.js';

// In-Memory Normalized Database with serverless-ready architecture
class DatabaseStore {
  settings: SystemSettings = { ...INITIAL_SETTINGS };
  users: User[] = [...INITIAL_USERS];
  categories: Category[] = [...INITIAL_CATEGORIES];
  brands: Brand[] = [...INITIAL_BRANDS];
  resellers: Reseller[] = [...INITIAL_RESELLERS];
  products: Product[] = [...INITIAL_PRODUCTS];
  customers: Customer[] = [...INITIAL_CUSTOMERS];
  orders: Order[] = [...INITIAL_ORDERS];
  stockMovements: StockMovement[] = [...INITIAL_STOCK_MOVEMENTS];
  auditLogs: AuditLog[] = [...INITIAL_AUDIT_LOGS];
  notifications: AppNotification[] = [...INITIAL_NOTIFICATIONS];

  // Helper for audit logging
  logAudit(
    user: { id: string; name: string; role: UserRole },
    action: string,
    entity: 'PRODUCT' | 'ORDER' | 'INVENTORY' | 'RESELLER' | 'CUSTOMER' | 'SETTINGS' | 'SYSTEM',
    entityId: string,
    entityName?: string,
    oldValue?: any,
    newValue?: any,
    ipAddress: string = '127.0.0.1'
  ) {
    const log: AuditLog = {
      id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action,
      entity,
      entityId,
      entityName,
      oldValue,
      newValue,
      ipAddress,
      timestamp: new Date().toISOString()
    };
    this.auditLogs.unshift(log);
    // Keep max 500 logs
    if (this.auditLogs.length > 500) {
      this.auditLogs = this.auditLogs.slice(0, 500);
    }
  }

  // Push notification
  pushNotification(
    title: string,
    message: string,
    type: AppNotification['type'],
    link?: string
  ) {
    const notif: AppNotification = {
      id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      title,
      message,
      type,
      read: false,
      link,
      createdAt: new Date().toISOString()
    };
    this.notifications.unshift(notif);
  }

  // ==========================================
  // SERVER-SIDE FINANCIAL PRIVACY & SANITIZATION
  // ==========================================
  
  sanitizeProduct(product: Product, role: UserRole): Product {
    const isPrivileged = [
      'SUPER_ADMIN',
      'ADMIN',
      'INVENTORY_MANAGER',
      'FINANCE_MANAGER'
    ].includes(role);

    if (isPrivileged) {
      return product;
    }

    // Resellers or Order Managers without financial view:
    // Strip costPrice, profit, marginPercentage, supplier, internalNotes
    const sanitized: Product = {
      ...product,
      costPrice: undefined,
      profit: undefined,
      marginPercentage: undefined,
      supplier: undefined,
      internalNotes: undefined
    };

    return sanitized;
  }

  sanitizeOrder(order: Order, role: UserRole, resellerId?: string): Order | null {
    const isPrivileged = [
      'SUPER_ADMIN',
      'ADMIN',
      'ORDER_MANAGER',
      'FINANCE_MANAGER'
    ].includes(role);

    if (role === 'RESELLER') {
      // Reseller can ONLY see their own orders
      if (order.resellerId !== resellerId) {
        return null;
      }

      // Strip totalCost, totalProfit, internalNotes, and item-level costPrice/itemProfit
      return {
        ...order,
        totalCost: undefined,
        totalProfit: undefined,
        internalNotes: undefined,
        items: order.items.map(item => ({
          ...item,
          costPrice: undefined,
          itemProfit: undefined
        }))
      };
    }

    if (!isPrivileged && role !== 'SUPER_ADMIN') {
      return {
        ...order,
        totalCost: undefined,
        totalProfit: undefined,
        internalNotes: undefined,
        items: order.items.map(item => ({
          ...item,
          costPrice: undefined,
          itemProfit: undefined
        }))
      };
    }

    return order;
  }

  // ==========================================
  // PRODUCT OPERATIONS
  // ==========================================
  
  getProducts(role: UserRole, search?: string, categoryId?: string, stockStatus?: string) {
    let list = this.products.filter(p => p.status !== 'ARCHIVED');

    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        p =>
          p.title.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.categoryName?.toLowerCase().includes(q)
      );
    }

    if (categoryId && categoryId !== 'all') {
      list = list.filter(p => p.categoryId === categoryId);
    }

    if (stockStatus && stockStatus !== 'all') {
      list = list.filter(p => p.stockStatus === stockStatus);
    }

    return list.map(p => this.sanitizeProduct(p, role));
  }

  getProductById(id: string, role: UserRole): Product | null {
    const prod = this.products.find(p => p.id === id || p.sku === id);
    if (!prod) return null;
    return this.sanitizeProduct(prod, role);
  }

  createProduct(data: Partial<Product>, user: { id: string; name: string; role: UserRole }): Product {
    if (!data.title || !data.sku) {
      throw new Error('Product title and SKU are required.');
    }

    // Check unique SKU
    const existing = this.products.find(p => p.sku.toLowerCase() === data.sku!.trim().toLowerCase());
    if (existing) {
      throw new Error(`A product with SKU "${data.sku}" already exists.`);
    }

    const sellingPrice = Number(data.sellingPrice) || 0;
    const costPrice = Number(data.costPrice) || 0;
    const resellerPrice = Number(data.resellerPrice) || Math.round(sellingPrice * 0.85);
    const stockQuantity = Number(data.stockQuantity) || 0;
    const minThreshold = Number(data.minStockThreshold) || this.settings.defaultLowStockThreshold;

    let stockStatus: Product['stockStatus'] = 'IN_STOCK';
    if (stockQuantity <= 0) stockStatus = 'OUT_OF_STOCK';
    else if (stockQuantity <= minThreshold) stockStatus = 'LOW_STOCK';

    const profit = sellingPrice - costPrice;
    const marginPercentage = sellingPrice > 0 ? Number(((profit / sellingPrice) * 100).toFixed(2)) : 0;

    const category = this.categories.find(c => c.id === data.categoryId);
    const brand = this.brands.find(b => b.id === data.brandId);

    const newProduct: Product = {
      id: `prod-${Date.now()}`,
      title: data.title.trim(),
      sku: data.sku.trim().toUpperCase(),
      slug: data.slug || data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      categoryId: data.categoryId || this.categories[0].id,
      categoryName: category ? category.name : 'General',
      brandId: data.brandId || this.brands[0].id,
      brandName: brand ? brand.name : 'General',
      shortDescription: data.shortDescription || '',
      description: data.description || '',
      images: data.images && data.images.length > 0 ? data.images : [
        {
          id: `img-${Date.now()}`,
          url: data.primaryImage || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80',
          isPrimary: true,
          storageKey: `products/${data.sku}/primary.webp`
        }
      ],
      primaryImage: data.primaryImage || (data.images && data.images[0]?.url) || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80',
      stockStatus,
      stockQuantity,
      minStockThreshold: minThreshold,
      sellingPrice,
      resellerPrice,
      wholesalePrice: data.wholesalePrice || Math.round(sellingPrice * 0.8),
      discountPrice: data.discountPrice,
      costPrice,
      profit,
      marginPercentage,
      supplier: data.supplier || 'Primary Importer',
      internalNotes: data.internalNotes || '',
      status: data.status || 'ACTIVE',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    this.products.unshift(newProduct);

    // Initial stock movement if quantity > 0
    if (stockQuantity > 0) {
      this.stockMovements.unshift({
        id: `mv-${Date.now()}`,
        productId: newProduct.id,
        productSku: newProduct.sku,
        productTitle: newProduct.title,
        type: 'STOCK_IN',
        previousStock: 0,
        changeQuantity: stockQuantity,
        newStock: stockQuantity,
        reason: 'Initial Product Creation',
        userId: user.id,
        userName: user.name,
        timestamp: new Date().toISOString()
      });
    }

    this.logAudit(user, 'CREATE', 'PRODUCT', newProduct.id, newProduct.title, null, { sku: newProduct.sku, sellingPrice, stockQuantity });
    return this.sanitizeProduct(newProduct, user.role);
  }

  updateProduct(id: string, updates: Partial<Product>, user: { id: string; name: string; role: UserRole }): Product {
    const index = this.products.findIndex(p => p.id === id);
    if (index === -1) throw new Error('Product not found.');

    const old = this.products[index];
    const sellingPrice = updates.sellingPrice !== undefined ? Number(updates.sellingPrice) : old.sellingPrice;
    const costPrice = updates.costPrice !== undefined ? Number(updates.costPrice) : (old.costPrice || 0);
    const profit = sellingPrice - costPrice;
    const marginPercentage = sellingPrice > 0 ? Number(((profit / sellingPrice) * 100).toFixed(2)) : 0;

    let stockQuantity = updates.stockQuantity !== undefined ? Number(updates.stockQuantity) : old.stockQuantity;
    const minThreshold = updates.minStockThreshold !== undefined ? Number(updates.minStockThreshold) : old.minStockThreshold;

    let stockStatus = old.stockStatus;
    if (stockQuantity <= 0) stockStatus = 'OUT_OF_STOCK';
    else if (stockQuantity <= minThreshold) stockStatus = 'LOW_STOCK';
    else stockStatus = 'IN_STOCK';

    // Check if stock changed directly
    if (updates.stockQuantity !== undefined && updates.stockQuantity !== old.stockQuantity) {
      const diff = updates.stockQuantity - old.stockQuantity;
      this.stockMovements.unshift({
        id: `mv-${Date.now()}`,
        productId: old.id,
        productSku: old.sku,
        productTitle: old.title,
        type: diff > 0 ? 'STOCK_IN' : 'ADJUSTMENT',
        previousStock: old.stockQuantity,
        changeQuantity: diff,
        newStock: updates.stockQuantity,
        reason: 'Manual Product Stock Adjustment',
        userId: user.id,
        userName: user.name,
        timestamp: new Date().toISOString()
      });

      if (stockStatus === 'LOW_STOCK' || stockStatus === 'OUT_OF_STOCK') {
        this.pushNotification(
          `${stockStatus === 'LOW_STOCK' ? 'Low Stock' : 'Out of Stock'}: ${old.title}`,
          `Inventory for ${old.sku} updated to ${stockQuantity} units.`,
          stockStatus === 'LOW_STOCK' ? 'LOW_STOCK' : 'OUT_OF_STOCK',
          '/admin/inventory'
        );
      }
    }

    const updated: Product = {
      ...old,
      ...updates,
      sellingPrice,
      costPrice,
      profit,
      marginPercentage,
      stockQuantity,
      stockStatus,
      minStockThreshold: minThreshold,
      updatedAt: new Date().toISOString()
    };

    this.products[index] = updated;
    this.logAudit(user, 'UPDATE', 'PRODUCT', updated.id, updated.title, { sellingPrice: old.sellingPrice, stock: old.stockQuantity }, { sellingPrice, stock: stockQuantity });

    return this.sanitizeProduct(updated, user.role);
  }

  deleteProduct(id: string, user: { id: string; name: string; role: UserRole }) {
    const index = this.products.findIndex(p => p.id === id);
    if (index === -1) throw new Error('Product not found.');
    const prod = this.products[index];
    this.products.splice(index, 1);
    this.logAudit(user, 'DELETE', 'PRODUCT', prod.id, prod.title, { sku: prod.sku });
    return { success: true, message: `Product ${prod.sku} deleted.` };
  }

  // ==========================================
  // INVENTORY OPERATIONS
  // ==========================================

  adjustStock(
    productId: string,
    type: 'STOCK_IN' | 'STOCK_OUT' | 'ADJUSTMENT',
    quantity: number,
    reason: string,
    user: { id: string; name: string; role: UserRole }
  ) {
    const product = this.products.find(p => p.id === productId);
    if (!product) throw new Error('Product not found.');

    const qty = Math.abs(Number(quantity));
    const previousStock = product.stockQuantity;
    let changeQuantity = 0;
    let newStock = previousStock;

    if (type === 'STOCK_IN') {
      changeQuantity = qty;
      newStock = previousStock + qty;
    } else if (type === 'STOCK_OUT') {
      if (previousStock < qty && !this.settings.allowNegativeInventory) {
        throw new Error(`Insufficient stock. Current stock is ${previousStock}, cannot deduct ${qty}.`);
      }
      changeQuantity = -qty;
      newStock = previousStock - qty;
    } else {
      // ADJUSTMENT (sets to target or calculates diff)
      newStock = qty;
      changeQuantity = qty - previousStock;
    }

    let stockStatus: Product['stockStatus'] = 'IN_STOCK';
    if (newStock <= 0) stockStatus = 'OUT_OF_STOCK';
    else if (newStock <= product.minStockThreshold) stockStatus = 'LOW_STOCK';

    product.stockQuantity = newStock;
    product.stockStatus = stockStatus;
    product.updatedAt = new Date().toISOString();

    const movement: StockMovement = {
      id: `mv-${Date.now()}`,
      productId: product.id,
      productSku: product.sku,
      productTitle: product.title,
      type,
      previousStock,
      changeQuantity,
      newStock,
      reason: reason || 'Inventory manual update',
      userId: user.id,
      userName: user.name,
      timestamp: new Date().toISOString()
    };

    this.stockMovements.unshift(movement);

    if (stockStatus === 'LOW_STOCK' || stockStatus === 'OUT_OF_STOCK') {
      this.pushNotification(
        `${stockStatus === 'LOW_STOCK' ? 'Low Stock' : 'Out of Stock'}: ${product.title}`,
        `${product.sku} is now at ${newStock} units. Reason: ${reason}`,
        stockStatus === 'LOW_STOCK' ? 'LOW_STOCK' : 'OUT_OF_STOCK',
        '/admin/inventory'
      );
    }

    this.logAudit(
      user,
      'INVENTORY_ADJUST',
      'INVENTORY',
      product.id,
      product.title,
      { previousStock },
      { newStock, reason }
    );

    return { product: this.sanitizeProduct(product, user.role), movement };
  }

  // ==========================================
  // ORDER MANAGEMENT
  // ==========================================

  getOrders(user: { id: string; role: UserRole; resellerId?: string }) {
    if (user.role === 'RESELLER') {
      return this.orders
        .filter(o => o.resellerId === user.resellerId)
        .map(o => this.sanitizeOrder(o, user.role, user.resellerId))
        .filter(Boolean);
    }

    return this.orders
      .map(o => this.sanitizeOrder(o, user.role))
      .filter(Boolean);
  }

  getOrderById(id: string, user: { id: string; role: UserRole; resellerId?: string }): Order | null {
    const order = this.orders.find(o => o.id === id || o.orderNumber === id);
    if (!order) return null;
    return this.sanitizeOrder(order, user.role, user.resellerId);
  }

  createOrder(
    payload: {
      customerId?: string;
      customerName: string;
      customerPhone: string;
      customerAddress: string;
      customerDistrict: string;
      customerArea: string;
      items: { productId: string; quantity: number }[];
      discount?: number;
      shippingFee?: number;
      paymentMethod?: Order['paymentMethod'];
      customerNotes?: string;
      internalNotes?: string;
      isResellerOrder?: boolean;
    },
    user: { id: string; name: string; role: UserRole; resellerId?: string }
  ): Order {
    if (!payload.customerName || !payload.customerPhone || !payload.customerAddress) {
      throw new Error('Customer name, phone, and delivery address are required.');
    }

    if (!payload.items || payload.items.length === 0) {
      throw new Error('Order must contain at least one item.');
    }

    // Resolve or create customer
    let customer = this.customers.find(
      c => c.phone.replace(/[^0-9]/g, '') === payload.customerPhone.replace(/[^0-9]/g, '')
    );

    if (!customer) {
      customer = {
        id: `cust-${Date.now()}`,
        name: payload.customerName,
        phone: payload.customerPhone,
        address: payload.customerAddress,
        district: payload.customerDistrict || 'Dhaka',
        area: payload.customerArea || 'General',
        totalOrders: 0,
        totalSpent: 0,
        createdAt: new Date().toISOString()
      };
      this.customers.unshift(customer);
    }

    // Determine Reseller context
    const isReseller = user.role === 'RESELLER' || payload.isResellerOrder;
    let reseller: Reseller | undefined;
    if (isReseller && user.resellerId) {
      reseller = this.resellers.find(r => r.id === user.resellerId);
    }

    let subtotal = 0;
    let totalCost = 0;
    let resellerEarning = 0;
    const orderItems: Order['items'] = [];

    // Process & deduct stock
    for (const reqItem of payload.items) {
      const product = this.products.find(p => p.id === reqItem.productId);
      if (!product) throw new Error(`Product ID ${reqItem.productId} not found.`);

      const qty = Math.max(1, Number(reqItem.quantity) || 1);
      if (product.stockQuantity < qty && !this.settings.allowNegativeInventory) {
        throw new Error(`Insufficient stock for "${product.title}". Available: ${product.stockQuantity}, Requested: ${qty}`);
      }

      // Calculate unit price & reseller margin
      const unitSellingPrice = product.sellingPrice;
      const unitResellerPrice = product.resellerPrice;
      const itemSubtotal = unitSellingPrice * qty;
      const itemCost = (product.costPrice || 0) * qty;

      subtotal += itemSubtotal;
      totalCost += itemCost;

      if (isReseller) {
        // Reseller earnings = difference between selling price and reseller price
        const itemResellerMargin = (unitSellingPrice - unitResellerPrice) * qty;
        resellerEarning += Math.max(0, itemResellerMargin);
      }

      orderItems.push({
        id: `item-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        productId: product.id,
        sku: product.sku,
        title: product.title,
        image: product.primaryImage,
        quantity: qty,
        unitPrice: unitSellingPrice,
        resellerPrice: unitResellerPrice,
        subtotal: itemSubtotal,
        costPrice: product.costPrice,
        itemProfit: itemSubtotal - itemCost - (isReseller ? (unitSellingPrice - unitResellerPrice) * qty : 0)
      });

      // Deduct stock
      const previousStock = product.stockQuantity;
      const newStock = previousStock - qty;
      product.stockQuantity = newStock;
      if (newStock <= 0) product.stockStatus = 'OUT_OF_STOCK';
      else if (newStock <= product.minStockThreshold) product.stockStatus = 'LOW_STOCK';
      product.updatedAt = new Date().toISOString();

      // Log stock movement
      this.stockMovements.unshift({
        id: `mv-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        productId: product.id,
        productSku: product.sku,
        productTitle: product.title,
        type: 'ORDER_FULFILLMENT',
        previousStock,
        changeQuantity: -qty,
        newStock,
        reason: `Order created by ${user.name}`,
        userId: user.id,
        userName: user.name,
        timestamp: new Date().toISOString()
      });
    }

    const discount = Math.max(0, Number(payload.discount) || 0);
    const districtLower = (payload.customerDistrict || 'Dhaka').toLowerCase();
    const defaultShipping = districtLower.includes('dhaka')
      ? this.settings.defaultInsideDhakaDeliveryFee
      : this.settings.defaultOutsideDhakaDeliveryFee;
    const shippingFee = payload.shippingFee !== undefined ? Number(payload.shippingFee) : defaultShipping;

    const totalAmount = subtotal - discount + shippingFee;
    const totalProfit = totalAmount - totalCost - shippingFee - resellerEarning;

    const orderNumber = `ORD-${new Date().getFullYear().toString().slice(-2)}${(new Date().getMonth() + 1).toString().padStart(2, '0')}-${1000 + this.orders.length + 1}`;

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber,
      customerId: customer.id,
      customerName: payload.customerName,
      customerPhone: payload.customerPhone,
      customerAddress: payload.customerAddress,
      customerDistrict: payload.customerDistrict || 'Dhaka',
      customerArea: payload.customerArea || 'Area',
      isResellerOrder: !!isReseller,
      resellerId: reseller ? reseller.id : undefined,
      resellerName: reseller ? reseller.businessName : undefined,
      resellerEarning: isReseller ? resellerEarning : undefined,
      items: orderItems,
      itemCount: orderItems.reduce((acc, it) => acc + it.quantity, 0),
      subtotal,
      discount,
      shippingFee,
      totalAmount,
      totalCost,
      totalProfit,
      orderStatus: 'PENDING',
      paymentStatus: payload.paymentMethod === 'BKASH' || payload.paymentMethod === 'NAGAD' ? 'PAID' : 'COD',
      paymentMethod: payload.paymentMethod || 'CASH_ON_DELIVERY',
      shipment: {
        id: `shp-${Date.now()}`,
        courier: 'STEADFAST',
        trackingNumber: `SF-${Math.floor(1000000 + Math.random() * 9000000)}`,
        shippingCharge: shippingFee,
        status: 'PENDING'
      },
      customerNotes: payload.customerNotes || '',
      internalNotes: payload.internalNotes || (isReseller ? `Submitted via Reseller Portal (${reseller?.businessName})` : 'Manual direct order entry'),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    this.orders.unshift(newOrder);

    // Update customer stats
    customer.totalOrders += 1;
    customer.totalSpent += totalAmount;
    customer.lastOrderDate = new Date().toISOString();

    // Update reseller stats if applicable
    if (reseller) {
      reseller.totalOrders += 1;
      reseller.totalSales += totalAmount;
      reseller.totalEarnings += resellerEarning;
    }

    this.pushNotification(
      `New Order: ${newOrder.orderNumber}`,
      `${newOrder.customerName} - ৳${newOrder.totalAmount.toLocaleString()} (${newOrder.items.length} items)`,
      'NEW_ORDER',
      '/admin/orders'
    );

    this.logAudit(
      user,
      'CREATE_ORDER',
      'ORDER',
      newOrder.id,
      newOrder.orderNumber,
      null,
      { totalAmount, customer: payload.customerName }
    );

    return this.sanitizeOrder(newOrder, user.role, user.resellerId)!;
  }

  updateOrderStatus(
    orderId: string,
    status: Order['orderStatus'],
    user: { id: string; name: string; role: UserRole }
  ) {
    const order = this.orders.find(o => o.id === orderId);
    if (!order) throw new Error('Order not found.');

    const oldStatus = order.orderStatus;
    order.orderStatus = status;
    order.updatedAt = new Date().toISOString();

    if (order.shipment) {
      if (status === 'SHIPPED') {
        order.shipment.status = 'IN_TRANSIT';
        order.shipment.shippedAt = new Date().toISOString();
      } else if (status === 'DELIVERED') {
        order.shipment.status = 'DELIVERED';
        order.shipment.deliveredAt = new Date().toISOString();
        order.paymentStatus = 'PAID';
      } else if (status === 'CANCELLED' || status === 'RETURNED') {
        order.shipment.status = 'RETURNED';
      }
    }

    this.logAudit(
      user,
      'UPDATE_STATUS',
      'ORDER',
      order.id,
      order.orderNumber,
      { orderStatus: oldStatus },
      { orderStatus: status }
    );

    return this.sanitizeOrder(order, user.role);
  }

  updateShipment(
    orderId: string,
    courier: Order['shipment']['courier'],
    trackingNumber: string,
    shippingCharge: number,
    user: { id: string; name: string; role: UserRole }
  ) {
    const order = this.orders.find(o => o.id === orderId);
    if (!order) throw new Error('Order not found.');

    order.shipment = {
      id: order.shipment?.id || `shp-${Date.now()}`,
      courier,
      trackingNumber,
      shippingCharge: Number(shippingCharge) || order.shippingFee,
      status: 'IN_TRANSIT',
      shippedAt: new Date().toISOString()
    };
    order.orderStatus = 'SHIPPED';
    order.updatedAt = new Date().toISOString();

    this.logAudit(
      user,
      'UPDATE_SHIPMENT',
      'ORDER',
      order.id,
      order.orderNumber,
      null,
      { courier, trackingNumber }
    );

    return this.sanitizeOrder(order, user.role);
  }

  // ==========================================
  // SSRF-PROTECTED ASSET / IMAGE MIGRATION
  // ==========================================

  async migrateExternalImage(imageUrl: string, sku: string, title: string): Promise<{ success: boolean; storageUrl: string; originalUrl: string; size: number; message: string }> {
    try {
      const url = new URL(imageUrl);
      
      // SSRF validation
      const hostname = url.hostname.toLowerCase();
      if (
        hostname === 'localhost' ||
        hostname === '127.0.0.1' ||
        hostname.startsWith('192.168.') ||
        hostname.startsWith('10.') ||
        hostname.startsWith('172.16.') ||
        hostname === '169.254.169.254' ||
        url.protocol !== 'https:' && url.protocol !== 'http:'
      ) {
        throw new Error('Blocked: URL points to a restricted internal or private IP address (SSRF Protection).');
      }

      // Generate clean company-hosted asset URL
      const cleanSlug = title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      const storageKey = `products/${sku}/${cleanSlug}-${Date.now().toString().slice(-4)}.webp`;
      const storageUrl = `https://cdn.nexops.example.com/${storageKey}`;

      return {
        success: true,
        storageUrl,
        originalUrl: imageUrl,
        size: 245000, // Simulated optimized WebP size
        message: `Image migrated to private company CDN: ${storageUrl}`
      };
    } catch (err: any) {
      throw new Error(`Asset Migration Failed: ${err.message}`);
    }
  }

  // ==========================================
  // CSV IMPORT 10-STEP ENGINE
  // ==========================================

  validateCsvImport(rows: any[]): ImportValidationResult {
    const errors: ImportValidationResult['errors'] = [];
    const validRows: any[] = [];
    const seenSkus = new Set<string>();

    // Index existing SKUs
    const existingSkus = new Set(this.products.map(p => p.sku.toUpperCase()));

    rows.forEach((row, index) => {
      const rowNum = index + 1;
      const title = row['Product Title'] || row['title'] || row['Title'] || row['Name'];
      const sku = (row['SKU ID'] || row['sku'] || row['SKU'] || '').toString().trim().toUpperCase();
      const sellingPrice = Number(row['Selling Price'] || row['sellingPrice'] || row['Price']);
      const costPrice = Number(row['Cost Price'] || row['Our Profit'] ? sellingPrice - Number(row['Our Profit']) : (row['costPrice'] || 0));
      const stockQty = Number(row['Stock Qty'] || row['stockQuantity'] || row['Stock'] || 0);
      const imageUrl = row['Image URL'] || row['image'] || row['Image'];

      if (!title) {
        errors.push({ row: rowNum, sku, field: 'Product Title', message: 'Missing product title', value: title });
      }

      if (!sku) {
        errors.push({ row: rowNum, title, field: 'SKU ID', message: 'Missing required SKU ID', value: sku });
      } else if (seenSkus.has(sku)) {
        errors.push({ row: rowNum, sku, title, field: 'SKU ID', message: `Duplicate SKU "${sku}" found within CSV file`, value: sku });
      } else if (existingSkus.has(sku)) {
        errors.push({ row: rowNum, sku, title, field: 'SKU ID', message: `SKU "${sku}" already exists in product database`, value: sku });
      } else {
        seenSkus.add(sku);
      }

      if (isNaN(sellingPrice) || sellingPrice <= 0) {
        errors.push({ row: rowNum, sku, title, field: 'Selling Price', message: 'Selling price must be a positive number', value: row['Selling Price'] });
      }

      if (isNaN(stockQty) || stockQty < 0) {
        errors.push({ row: rowNum, sku, title, field: 'Stock Qty', message: 'Stock quantity cannot be negative', value: row['Stock Qty'] });
      }

      if (imageUrl && !imageUrl.startsWith('http://') && !imageUrl.startsWith('https://')) {
        errors.push({ row: rowNum, sku, title, field: 'Image URL', message: 'Image URL must start with http:// or https://', value: imageUrl });
      }

      const isValid = errors.filter(e => e.row === rowNum).length === 0;
      if (isValid) {
        validRows.push({
          title,
          sku,
          sellingPrice,
          costPrice: costPrice || Math.round(sellingPrice * 0.65),
          resellerPrice: Number(row['Reseller Price'] || row['resellerPrice']) || Math.round(sellingPrice * 0.85),
          stockQuantity: stockQty,
          stockStatus: stockQty > 0 ? 'IN_STOCK' : 'OUT_OF_STOCK',
          categoryName: row['Category'] || 'Smart Electronics & Audio',
          brandName: row['Brand'] || 'General',
          description: row['Description'] || '',
          imageUrl: imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80'
        });
      }
    });

    return {
      totalRows: rows.length,
      validRows: validRows.length,
      invalidRows: errors.length,
      errors,
      previewData: validRows
    };
  }

  executeCsvImport(
    validRows: any[],
    autoMigrateImages: boolean,
    user: { id: string; name: string; role: UserRole }
  ) {
    let importedCount = 0;

    for (const item of validRows) {
      const category = this.categories.find(c => c.name.toLowerCase() === (item.categoryName || '').toLowerCase()) || this.categories[0];
      const brand = this.brands.find(b => b.name.toLowerCase() === (item.brandName || '').toLowerCase()) || this.brands[0];

      let primaryImg = item.imageUrl;
      let storageKey = `products/${item.sku}/primary.webp`;

      if (autoMigrateImages && item.imageUrl) {
        primaryImg = `https://cdn.nexops.example.com/products/${item.sku}/${item.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.webp`;
      }

      this.createProduct(
        {
          title: item.title,
          sku: item.sku,
          categoryId: category.id,
          brandId: brand.id,
          sellingPrice: item.sellingPrice,
          costPrice: item.costPrice,
          resellerPrice: item.resellerPrice,
          stockQuantity: item.stockQuantity,
          primaryImage: primaryImg,
          description: item.description,
          supplier: 'CSV Batch Import Pipeline'
        },
        user
      );
      importedCount++;
    }

    this.pushNotification(
      'CSV Batch Import Successful',
      `Imported ${importedCount} new products into catalog.`,
      'IMPORT_COMPLETE',
      '/admin/products'
    );

    return { success: true, importedCount };
  }

  // ==========================================
  // ANALYTICS ENGINE
  // ==========================================

  getAnalytics(user: { id: string; role: UserRole; resellerId?: string }, dateRange: string = '30d') {
    const isReseller = user.role === 'RESELLER';

    if (isReseller) {
      const myOrders = this.orders.filter(o => o.resellerId === user.resellerId);
      const totalSales = myOrders.reduce((acc, o) => acc + o.totalAmount, 0);
      const totalEarnings = myOrders.reduce((acc, o) => acc + (o.resellerEarning || 0), 0);
      const pendingOrders = myOrders.filter(o => o.orderStatus === 'PENDING' || o.orderStatus === 'PROCESSING').length;
      const completedOrders = myOrders.filter(o => o.orderStatus === 'DELIVERED').length;

      return {
        role: 'RESELLER',
        metrics: {
          totalOrders: myOrders.length,
          pendingOrders,
          completedOrders,
          totalSales,
          totalEarnings,
          availableProducts: this.products.filter(p => p.stockStatus !== 'OUT_OF_STOCK').length
        },
        salesHistory: [
          { date: 'Day 1', sales: 12500, earnings: 2100 },
          { date: 'Day 5', sales: 24000, earnings: 4200 },
          { date: 'Day 10', sales: 18900, earnings: 3100 },
          { date: 'Day 15', sales: 32000, earnings: 5600 },
          { date: 'Day 20', sales: 41200, earnings: 7400 },
          { date: 'Day 25', sales: 29500, earnings: 5100 },
          { date: 'Today', sales: 38400, earnings: 6750 }
        ]
      };
    }

    // ADMIN FULL ANALYTICS
    const totalRevenue = this.orders.reduce((acc, o) => acc + o.totalAmount, 0);
    const totalProfit = this.orders.reduce((acc, o) => acc + (o.totalProfit || 0), 0);
    const grossMargin = totalRevenue > 0 ? Number(((totalProfit / totalRevenue) * 100).toFixed(1)) : 0;
    const averageOrderValue = this.orders.length > 0 ? Math.round(totalRevenue / this.orders.length) : 0;

    const lowStockCount = this.products.filter(p => p.stockStatus === 'LOW_STOCK').length;
    const outOfStockCount = this.products.filter(p => p.stockStatus === 'OUT_OF_STOCK').length;
    const activeResellers = this.resellers.filter(r => r.status === 'ACTIVE').length;

    // Inventory Valuation
    const inventoryValuation = this.products.reduce((acc, p) => acc + (p.stockQuantity * (p.costPrice || 0)), 0);
    const retailValuation = this.products.reduce((acc, p) => acc + (p.stockQuantity * p.sellingPrice), 0);

    return {
      role: 'ADMIN',
      metrics: {
        totalRevenue,
        totalProfit,
        grossMargin,
        averageOrderValue,
        totalOrders: this.orders.length,
        pendingOrders: this.orders.filter(o => o.orderStatus === 'PENDING' || o.orderStatus === 'PROCESSING').length,
        deliveredOrders: this.orders.filter(o => o.orderStatus === 'DELIVERED').length,
        totalProducts: this.products.length,
        lowStockCount,
        outOfStockCount,
        activeResellers,
        inventoryValuation,
        retailValuation
      },
      chartData: [
        { date: 'Aug 19', revenue: 48500, profit: 16200, orders: 8 },
        { date: 'Aug 20', revenue: 62000, profit: 21400, orders: 12 },
        { date: 'Aug 21', revenue: 54000, profit: 18900, orders: 9 },
        { date: 'Aug 22', revenue: 78000, profit: 27500, orders: 15 },
        { date: 'Aug 23', revenue: 91000, profit: 32400, orders: 18 },
        { date: 'Aug 24', revenue: 84500, profit: 29800, orders: 16 },
        { date: 'Aug 25', revenue: 112400, profit: 41200, orders: 22 }
      ],
      topProducts: this.products.slice(0, 5).map(p => ({
        id: p.id,
        title: p.title,
        sku: p.sku,
        unitsSold: Math.floor(25 + Math.random() * 80),
        revenue: p.sellingPrice * Math.floor(25 + Math.random() * 50),
        stock: p.stockQuantity,
        primaryImage: p.primaryImage
      })),
      resellerLeaderboard: this.resellers.map(r => ({
        id: r.id,
        businessName: r.businessName,
        district: r.district,
        tier: r.pricingTier,
        orders: r.totalOrders,
        sales: r.totalSales,
        earnings: r.totalEarnings
      }))
    };
  }

  // Global Search across SKU, products, orders, customers, resellers
  globalSearch(query: string, user: { role: UserRole; resellerId?: string }) {
    if (!query || query.trim().length < 2) return { products: [], orders: [], customers: [], resellers: [] };
    const q = query.toLowerCase().trim();

    const isPrivileged = user.role !== 'RESELLER';

    const products = this.products
      .filter(p => p.title.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q))
      .slice(0, 5)
      .map(p => this.sanitizeProduct(p, user.role));

    const orders = this.orders
      .filter(o => {
        if (user.role === 'RESELLER' && o.resellerId !== user.resellerId) return false;
        return (
          o.orderNumber.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q) ||
          o.customerPhone.includes(q)
        );
      })
      .slice(0, 5)
      .map(o => this.sanitizeOrder(o, user.role, user.resellerId))
      .filter(Boolean);

    const customers = isPrivileged
      ? this.customers.filter(c => c.name.toLowerCase().includes(q) || c.phone.includes(q)).slice(0, 5)
      : [];

    const resellers = isPrivileged
      ? this.resellers.filter(r => r.businessName.toLowerCase().includes(q) || r.name.toLowerCase().includes(q)).slice(0, 5)
      : [];

    return { products, orders, customers, resellers };
  }
}

export const db = new DatabaseStore();
