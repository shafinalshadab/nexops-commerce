import React from 'react';
import { useApp } from '../context/AppContext.js';
import {
  LayoutDashboard,
  Package,
  Boxes,
  ShoppingCart,
  Users2,
  Users,
  FileSpreadsheet,
  Image,
  TrendingUp,
  History,
  Settings,
  Store,
  DollarSign,
  PlusCircle,
  HelpCircle,
  LogOut
} from 'lucide-react';

export const Sidebar: React.FC<{
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}> = ({ isOpenMobile, onCloseMobile }) => {
  const { currentUser, activeTab, setActiveTab, settings } = useApp();

  const isReseller = currentUser?.role === 'RESELLER';

  const adminNavItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'products', label: 'Products & SKU', icon: Package },
    { id: 'inventory', label: 'Inventory & Stock', icon: Boxes },
    { id: 'orders', label: 'Orders & Dispatch', icon: ShoppingCart },
    { id: 'resellers', label: 'Reseller Network', icon: Users2 },
    { id: 'customers', label: 'Customers (CRM)', icon: Users },
    { id: 'import-export', label: 'CSV Import / Export', icon: FileSpreadsheet },
    { id: 'assets', label: 'Asset CDN & Images', icon: Image },
    { id: 'analytics', label: 'Sales & Profit Analytics', icon: TrendingUp },
    { id: 'audit-logs', label: 'Audit Trail', icon: History },
    { id: 'settings', label: 'Settings & RBAC', icon: Settings },
  ];

  const resellerNavItems = [
    { id: 'dashboard', label: 'My Dashboard', icon: LayoutDashboard },
    { id: 'products', label: 'Product Catalog', icon: Package },
    { id: 'orders', label: 'My Orders & Tracking', icon: ShoppingCart },
    { id: 'customers', label: 'My Customers', icon: Users },
    { id: 'resellers', label: 'Earnings & Payouts', icon: DollarSign },
  ];

  const navItems = isReseller ? resellerNavItems : adminNavItems;

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpenMobile && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 bg-[#0f0f0f] border-r border-slate-800 flex flex-col transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 px-5 flex items-center gap-3 border-b border-slate-800 bg-[#0a0a0a]/60">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold shadow-lg shadow-indigo-600/30">
            N
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-sm text-white tracking-tight flex items-center gap-1.5">
              NexOps <span className="text-indigo-400 font-medium text-xs">Commerce</span>
            </span>
            <span className="text-[10px] text-slate-500 font-mono">v2.4 · {isReseller ? 'Reseller Portal' : 'Enterprise OS'}</span>
          </div>
        </div>

        {/* Navigation Items */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          <div className="px-3 pb-2 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
            {isReseller ? 'Reseller Workspace' : 'Operations Management'}
          </div>

          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  onCloseMobile();
                }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                  isActive
                    ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/30 font-semibold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-400' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Current Logged In Badge & Bangladesh Currency Info */}
        <div className="p-3 border-t border-slate-800 bg-[#0a0a0a]/60">
          <div className="flex items-center gap-2.5 p-2 rounded-lg bg-[#121212] border border-slate-800">
            <img
              src={currentUser?.avatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100'}
              alt=""
              className="w-8 h-8 rounded-full object-cover shrink-0 border border-slate-700"
            />
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold text-slate-200 truncate">{currentUser?.name}</div>
              <div className="text-[10px] text-slate-400 truncate flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                <span>{currentUser?.role.replace('_', ' ')}</span>
              </div>
            </div>
          </div>

          <div className="mt-2.5 px-2 flex items-center justify-between text-[10px] text-slate-500 font-mono">
            <span>Currency: ৳ BDT</span>
            <span>Asia/Dhaka</span>
          </div>
        </div>
      </aside>
    </>
  );
};
