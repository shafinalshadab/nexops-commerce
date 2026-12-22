import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  User,
  Product,
  Order,
  Customer,
  Reseller,
  StockMovement,
  AppNotification,
  SystemSettings,
  AuditLog
} from '../types.js';
import { api, getApiUserId } from '../lib/api.js';

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
}

interface AppContextType {
  currentUser: User | null;
  usersList: User[];
  switchUser: (userId: string) => Promise<void>;
  
  // Data
  products: Product[];
  orders: Order[];
  inventoryMovements: StockMovement[];
  resellers: Reseller[];
  customers: Customer[];
  settings: SystemSettings | null;
  notifications: AppNotification[];
  auditLogs: AuditLog[];
  
  // Loaders
  isLoading: boolean;
  reloadAll: () => Promise<void>;
  reloadProducts: () => Promise<void>;
  reloadOrders: () => Promise<void>;
  reloadInventory: () => Promise<void>;
  reloadResellers: () => Promise<void>;
  reloadCustomers: () => Promise<void>;
  reloadNotifications: () => Promise<void>;
  reloadAuditLogs: () => Promise<void>;
  reloadSettings: () => Promise<void>;

  // Navigation
  activeTab: string;
  setActiveTab: (tab: string) => void;

  // Modals & Palette
  isCommandPaletteOpen: boolean;
  setIsCommandPaletteOpen: (open: boolean) => void;

  // Selected details drawer
  selectedProduct: Product | null;
  setSelectedProduct: (p: Product | null) => void;
  selectedOrder: Order | null;
  setSelectedOrder: (o: Order | null) => void;

  // Theme & Toasts
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  toasts: ToastMessage[];
  showToast: (message: string, type?: ToastMessage['type']) => void;
  removeToast: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [usersList, setUsersList] = useState<User[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [inventoryMovements, setInventoryMovements] = useState<StockMovement[]>([]);
  const [resellers, setResellers] = useState<Reseller[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [settings, setSettings] = useState<SystemSettings | null>(null);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = (message: string, type: ToastMessage['type'] = 'info') => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const toggleTheme = () => {
    setTheme(prev => {
      const next = prev === 'dark' ? 'light' : 'dark';
      if (next === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      return next;
    });
  };

  // Initial Load
  const reloadAll = async () => {
    try {
      setIsLoading(true);
      const [usersRes, meRes, prodRes, ordRes, setRes, notifRes] = await Promise.all([
        api.getUsers(),
        api.getMe(),
        api.getProducts(),
        api.getOrders(),
        api.getSettings(),
        api.getNotifications()
      ]);

      setUsersList(usersRes.users || []);
      setCurrentUser(meRes.user || usersRes.users[0]);
      setProducts(prodRes.products || []);
      setOrders(ordRes.orders || []);
      setSettings(setRes.settings);
      setNotifications(notifRes.notifications || []);

      // Load additional data if authorized
      if (meRes.user.role !== 'RESELLER') {
        const [movRes, resRes, custRes, logsRes] = await Promise.all([
          api.getStockMovements().catch(() => ({ movements: [] })),
          api.getResellers().catch(() => ({ resellers: [] })),
          api.getCustomers().catch(() => ({ customers: [] })),
          api.getAuditLogs().catch(() => ({ logs: [] }))
        ]);
        setInventoryMovements(movRes.movements || []);
        setResellers(resRes.resellers || []);
        setCustomers(custRes.customers || []);
        setAuditLogs(logsRes.logs || []);
      } else {
        const custRes = await api.getCustomers().catch(() => ({ customers: [] }));
        setCustomers(custRes.customers || []);
        setAuditLogs([]);
      }
    } catch (err: any) {
      console.error('Failed to load initial dataset', err);
      showToast(err.message || 'Error loading platform data', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const reloadProducts = async () => {
    try {
      const res = await api.getProducts();
      setProducts(res.products || []);
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const reloadOrders = async () => {
    try {
      const res = await api.getOrders();
      setOrders(res.orders || []);
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const reloadInventory = async () => {
    try {
      const [movRes, prodRes] = await Promise.all([api.getStockMovements(), api.getProducts()]);
      setInventoryMovements(movRes.movements || []);
      setProducts(prodRes.products || []);
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const reloadResellers = async () => {
    try {
      const res = await api.getResellers();
      setResellers(res.resellers || []);
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const reloadCustomers = async () => {
    try {
      const res = await api.getCustomers();
      setCustomers(res.customers || []);
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const reloadNotifications = async () => {
    try {
      const res = await api.getNotifications();
      setNotifications(res.notifications || []);
    } catch (err: any) {
      console.error(err);
    }
  };

  const reloadAuditLogs = async () => {
    try {
      const res = await api.getAuditLogs();
      setAuditLogs(res.logs || []);
    } catch (err: any) {
      console.error(err);
    }
  };

  const reloadSettings = async () => {
    try {
      const res = await api.getSettings();
      setSettings(res.settings || null);
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const switchUser = async (userId: string) => {
    try {
      setIsLoading(true);
      const res = await api.switchUser(userId);
      setCurrentUser(res.user);
      
      // If switching to reseller, switch default active tab to dashboard
      if (res.user.role === 'RESELLER') {
        setActiveTab('dashboard');
      }

      showToast(`Switched profile to: ${res.user.name} (${res.user.role})`, 'success');
      await reloadAll();
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Default to dark mode
    document.documentElement.classList.add('dark');
    reloadAll();

    // Global Cmd+K / Ctrl+K listener
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen(prev => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <AppContext.Provider
      value={{
        currentUser,
        usersList,
        switchUser,
        products,
        orders,
        inventoryMovements,
        resellers,
        customers,
        settings,
        notifications,
        auditLogs,
        isLoading,
        reloadAll,
        reloadProducts,
        reloadOrders,
        reloadInventory,
        reloadResellers,
        reloadCustomers,
        reloadNotifications,
        reloadAuditLogs,
        reloadSettings,
        activeTab,
        setActiveTab,
        isCommandPaletteOpen,
        setIsCommandPaletteOpen,
        selectedProduct,
        setSelectedProduct,
        selectedOrder,
        setSelectedOrder,
        theme,
        toggleTheme,
        toasts,
        showToast,
        removeToast
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
