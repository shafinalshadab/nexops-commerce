import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { db } from './server/db.js';
import { UserRole } from './src/types.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Request Auth Context Middleware
  // Supports x-user-id / x-user-role headers, defaulting to Super Admin
  app.use((req, res, next) => {
    const userId = (req.headers['x-user-id'] as string) || 'usr-1';
    let user = db.users.find(u => u.id === userId);
    
    if (!user) {
      // Fallback to first user
      user = db.users[0];
    }

    // Attach user context to request
    (req as any).user = user;
    next();
  });

  // ===================================================
  // AUTH & SESSION APIS
  // ===================================================

  app.get('/api/auth/me', (req, res) => {
    const user = (req as any).user;
    res.json({ success: true, user });
  });

  app.get('/api/auth/users', (req, res) => {
    res.json({ success: true, users: db.users });
  });

  app.post('/api/auth/switch-user', (req, res) => {
    const { userId } = req.body;
    const user = db.users.find(u => u.id === userId);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    res.json({ success: true, user });
  });

  // ===================================================
  // PRODUCT APIS
  // ===================================================

  app.get('/api/products', (req, res) => {
    try {
      const user = (req as any).user;
      const { search, categoryId, stockStatus } = req.query;
      const products = db.getProducts(
        user.role,
        search as string,
        categoryId as string,
        stockStatus as string
      );
      res.json({ success: true, products });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.get('/api/products/:id', (req, res) => {
    try {
      const user = (req as any).user;
      const product = db.getProductById(req.params.id, user.role);
      if (!product) {
        return res.status(404).json({ success: false, error: 'Product not found' });
      }
      res.json({ success: true, product });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.post('/api/products', (req, res) => {
    try {
      const user = (req as any).user;
      if (user.role === 'RESELLER') {
        return res.status(403).json({ success: false, error: 'Resellers are unauthorized to create products.' });
      }
      const product = db.createProduct(req.body, user);
      res.status(201).json({ success: true, product });
    } catch (err: any) {
      res.status(400).json({ success: false, error: err.message });
    }
  });

  app.put('/api/products/:id', (req, res) => {
    try {
      const user = (req as any).user;
      if (user.role === 'RESELLER') {
        return res.status(403).json({ success: false, error: 'Resellers are unauthorized to edit products.' });
      }
      const product = db.updateProduct(req.params.id, req.body, user);
      res.json({ success: true, product });
    } catch (err: any) {
      res.status(400).json({ success: false, error: err.message });
    }
  });

  app.delete('/api/products/:id', (req, res) => {
    try {
      const user = (req as any).user;
      if (user.role !== 'SUPER_ADMIN' && user.role !== 'ADMIN') {
        return res.status(403).json({ success: false, error: 'Only administrators can delete products.' });
      }
      const result = db.deleteProduct(req.params.id, user);
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ success: false, error: err.message });
    }
  });

  // ===================================================
  // INVENTORY & STOCK APIS
  // ===================================================

  app.get('/api/inventory/movements', (req, res) => {
    try {
      const user = (req as any).user;
      if (user.role === 'RESELLER') {
        return res.status(403).json({ success: false, error: 'Reseller access denied.' });
      }
      res.json({ success: true, movements: db.stockMovements });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.post('/api/inventory/adjust', (req, res) => {
    try {
      const user = (req as any).user;
      if (user.role === 'RESELLER') {
        return res.status(403).json({ success: false, error: 'Reseller access denied.' });
      }
      const { productId, type, quantity, reason } = req.body;
      const result = db.adjustStock(productId, type, quantity, reason, user);
      res.json({ success: true, ...result });
    } catch (err: any) {
      res.status(400).json({ success: false, error: err.message });
    }
  });

  // ===================================================
  // ORDER APIS
  // ===================================================

  app.get('/api/orders', (req, res) => {
    try {
      const user = (req as any).user;
      const orders = db.getOrders(user);
      res.json({ success: true, orders });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.get('/api/orders/:id', (req, res) => {
    try {
      const user = (req as any).user;
      const order = db.getOrderById(req.params.id, user);
      if (!order) {
        return res.status(404).json({ success: false, error: 'Order not found or unauthorized' });
      }
      res.json({ success: true, order });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.post('/api/orders', (req, res) => {
    try {
      const user = (req as any).user;
      const order = db.createOrder(req.body, user);
      res.status(201).json({ success: true, order });
    } catch (err: any) {
      res.status(400).json({ success: false, error: err.message });
    }
  });

  app.patch('/api/orders/:id/status', (req, res) => {
    try {
      const user = (req as any).user;
      if (user.role === 'RESELLER') {
        return res.status(403).json({ success: false, error: 'Resellers cannot modify order fulfillment status.' });
      }
      const { status } = req.body;
      const order = db.updateOrderStatus(req.params.id, status, user);
      res.json({ success: true, order });
    } catch (err: any) {
      res.status(400).json({ success: false, error: err.message });
    }
  });

  app.post('/api/orders/:id/shipment', (req, res) => {
    try {
      const user = (req as any).user;
      if (user.role === 'RESELLER') {
        return res.status(403).json({ success: false, error: 'Resellers cannot dispatch shipments directly.' });
      }
      const { courier, trackingNumber, shippingCharge } = req.body;
      const order = db.updateShipment(req.params.id, courier, trackingNumber, shippingCharge, user);
      res.json({ success: true, order });
    } catch (err: any) {
      res.status(400).json({ success: false, error: err.message });
    }
  });

  // ===================================================
  // RESELLER MANAGEMENT APIS
  // ===================================================

  app.get('/api/resellers', (req, res) => {
    try {
      const user = (req as any).user;
      if (user.role === 'RESELLER') {
        const myReseller = db.resellers.find(r => r.id === user.resellerId);
        return res.json({ success: true, resellers: myReseller ? [myReseller] : [] });
      }
      res.json({ success: true, resellers: db.resellers });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.post('/api/resellers', (req, res) => {
    try {
      const user = (req as any).user;
      if (user.role === 'RESELLER') {
        return res.status(403).json({ success: false, error: 'Unauthorized.' });
      }
      const { name, businessName, phone, email, address, district, pricingTier } = req.body;
      const newReseller = {
        id: `res-${Date.now()}`,
        userId: `usr-${Date.now()}`,
        name,
        businessName,
        phone,
        email,
        address,
        district: district || 'Dhaka',
        status: 'ACTIVE' as const,
        pricingTier: pricingTier || 'STANDARD',
        totalOrders: 0,
        totalSales: 0,
        totalEarnings: 0,
        commissionRate: pricingTier === 'VIP' ? 18 : 15,
        joinedDate: new Date().toISOString()
      };
      db.resellers.unshift(newReseller);
      db.logAudit(user, 'CREATE_RESELLER', 'RESELLER', newReseller.id, newReseller.businessName);
      res.status(201).json({ success: true, reseller: newReseller });
    } catch (err: any) {
      res.status(400).json({ success: false, error: err.message });
    }
  });

  app.patch('/api/resellers/:id', (req, res) => {
    try {
      const user = (req as any).user;
      if (user.role === 'RESELLER') {
        return res.status(403).json({ success: false, error: 'Unauthorized.' });
      }
      const index = db.resellers.findIndex(r => r.id === req.params.id);
      if (index === -1) return res.status(404).json({ success: false, error: 'Reseller not found' });
      db.resellers[index] = { ...db.resellers[index], ...req.body };
      db.logAudit(user, 'UPDATE_RESELLER', 'RESELLER', req.params.id, db.resellers[index].businessName);
      res.json({ success: true, reseller: db.resellers[index] });
    } catch (err: any) {
      res.status(400).json({ success: false, error: err.message });
    }
  });

  // ===================================================
  // CUSTOMER CRM APIS
  // ===================================================

  app.get('/api/customers', (req, res) => {
    try {
      const user = (req as any).user;
      if (user.role === 'RESELLER') {
        // Reseller gets customers from their own orders
        const myOrderCustomerPhones = new Set(
          db.orders.filter(o => o.resellerId === user.resellerId).map(o => o.customerPhone)
        );
        const myCustomers = db.customers.filter(c => myOrderCustomerPhones.has(c.phone));
        return res.json({ success: true, customers: myCustomers });
      }
      res.json({ success: true, customers: db.customers });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // ===================================================
  // CSV IMPORT / EXPORT APIS
  // ===================================================

  app.post('/api/import/validate', (req, res) => {
    try {
      const { rows } = req.body;
      if (!Array.isArray(rows)) {
        return res.status(400).json({ success: false, error: 'Invalid payload. Array of rows expected.' });
      }
      const result = db.validateCsvImport(rows);
      res.json({ success: true, result });
    } catch (err: any) {
      res.status(400).json({ success: false, error: err.message });
    }
  });

  app.post('/api/import/execute', (req, res) => {
    try {
      const user = (req as any).user;
      if (user.role === 'RESELLER') {
        return res.status(403).json({ success: false, error: 'Resellers cannot import batch catalogs.' });
      }
      const { validRows, autoMigrateImages } = req.body;
      const result = db.executeCsvImport(validRows, autoMigrateImages, user);
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ success: false, error: err.message });
    }
  });

  app.get('/api/export/:entity', (req, res) => {
    try {
      const user = (req as any).user;
      const entity = req.params.entity;

      if (entity === 'products') {
        const products = db.getProducts(user.role);
        // Build CSV format string
        const isPrivileged = user.role !== 'RESELLER';
        const headers = isPrivileged
          ? ['SKU', 'Title', 'Category', 'Stock Qty', 'Stock Status', 'Cost Price (BDT)', 'Selling Price (BDT)', 'Reseller Price (BDT)', 'Profit (BDT)', 'Status']
          : ['SKU', 'Title', 'Category', 'Stock Qty', 'Stock Status', 'Selling Price (BDT)', 'Reseller Price (BDT)', 'Status'];

        const lines = [headers.join(',')];
        for (const p of products) {
          const row = isPrivileged
            ? [
                `"${p.sku}"`,
                `"${p.title.replace(/"/g, '""')}"`,
                `"${p.categoryName || ''}"`,
                p.stockQuantity,
                p.stockStatus,
                p.costPrice || 0,
                p.sellingPrice,
                p.resellerPrice,
                p.profit || 0,
                p.status
              ]
            : [
                `"${p.sku}"`,
                `"${p.title.replace(/"/g, '""')}"`,
                `"${p.categoryName || ''}"`,
                p.stockQuantity,
                p.stockStatus,
                p.sellingPrice,
                p.resellerPrice,
                p.status
              ];
          lines.push(row.join(','));
        }

        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename="nexops-products-${Date.now()}.csv"`);
        return res.send(lines.join('\n'));
      }

      if (entity === 'orders') {
        const orders = db.getOrders(user);
        const headers = ['Order Number', 'Date', 'Customer Name', 'Phone', 'District', 'Total (BDT)', 'Status', 'Payment', 'Courier', 'Tracking'];
        const lines = [headers.join(',')];
        for (const o of orders) {
          lines.push([
            `"${o.orderNumber}"`,
            `"${o.createdAt.split('T')[0]}"`,
            `"${o.customerName}"`,
            `"${o.customerPhone}"`,
            `"${o.customerDistrict}"`,
            o.totalAmount,
            o.orderStatus,
            o.paymentStatus,
            `"${o.shipment?.courier || ''}"`,
            `"${o.shipment?.trackingNumber || ''}"`
          ].join(','));
        }
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename="nexops-orders-${Date.now()}.csv"`);
        return res.send(lines.join('\n'));
      }

      res.status(400).json({ error: 'Unknown entity export type' });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // ===================================================
  // DIGITAL ASSET & SSRF IMAGE MIGRATION APIS
  // ===================================================

  app.post('/api/assets/migrate-url', async (req, res) => {
    try {
      const { imageUrl, sku, title } = req.body;
      if (!imageUrl) {
        return res.status(400).json({ success: false, error: 'Image URL is required' });
      }
      const result = await db.migrateExternalImage(imageUrl, sku || 'SKU-TEMP', title || 'Product');
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ success: false, error: err.message });
    }
  });

  // ===================================================
  // ANALYTICS, AUDIT LOGS, NOTIFICATIONS & SETTINGS
  // ===================================================

  app.get('/api/analytics', (req, res) => {
    try {
      const user = (req as any).user;
      const { range } = req.query;
      const data = db.getAnalytics(user, range as string);
      res.json({ success: true, data });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.get('/api/audit-logs', (req, res) => {
    try {
      const user = (req as any).user;
      if (user.role === 'RESELLER') {
        return res.status(403).json({ success: false, error: 'Reseller access denied.' });
      }
      res.json({ success: true, logs: db.auditLogs });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.get('/api/notifications', (req, res) => {
    try {
      res.json({ success: true, notifications: db.notifications });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.patch('/api/notifications/:id/read', (req, res) => {
    try {
      const notif = db.notifications.find(n => n.id === req.params.id);
      if (notif) notif.read = true;
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.post('/api/notifications/mark-all-read', (req, res) => {
    try {
      db.notifications.forEach(n => (n.read = true));
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.get('/api/settings', (req, res) => {
    try {
      res.json({ success: true, settings: db.settings });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.put('/api/settings', (req, res) => {
    try {
      const user = (req as any).user;
      if (user.role !== 'SUPER_ADMIN' && user.role !== 'ADMIN') {
        return res.status(403).json({ success: false, error: 'Admin permission required.' });
      }
      db.settings = { ...db.settings, ...req.body };
      db.logAudit(user, 'UPDATE_SETTINGS', 'SETTINGS', 'global-settings', 'System Configuration');
      res.json({ success: true, settings: db.settings });
    } catch (err: any) {
      res.status(400).json({ success: false, error: err.message });
    }
  });

  app.get('/api/search', (req, res) => {
    try {
      const user = (req as any).user;
      const { q } = req.query;
      const results = db.globalSearch(q as string, user);
      res.json({ success: true, results });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // ===================================================
  // VITE DEVELOPMENT MIDDLEWARE / SPA STATIC SERVE
  // ===================================================

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NexOps Commerce Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
