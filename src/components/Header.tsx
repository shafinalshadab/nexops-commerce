import React, { useState } from 'react';
import { useApp } from '../context/AppContext.js';
import {
  Search,
  Bell,
  Sun,
  Moon,
  Shield,
  UserCheck,
  Check,
  ChevronDown,
  Plus,
  Package,
  ShoppingCart,
  UserPlus,
  FileSpreadsheet,
  ExternalLink,
  Store
} from 'lucide-react';
import { api } from '../lib/api.js';

export const Header: React.FC<{
  onOpenProductModal?: () => void;
  onOpenOrderModal?: () => void;
}> = ({ onOpenProductModal, onOpenOrderModal }) => {
  const {
    currentUser,
    usersList,
    switchUser,
    notifications,
    reloadNotifications,
    setIsCommandPaletteOpen,
    setActiveTab,
    theme,
    toggleTheme,
    showToast
  } = useApp();

  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);

  const unreadCount = (notifications || []).filter(n => !n.read).length;

  const handleMarkAllRead = async () => {
    try {
      await api.markAllNotificationsRead();
      await reloadNotifications();
      showToast('All notifications marked as read', 'info');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleNotificationClick = async (notifId: string, link?: string) => {
    try {
      await api.markNotificationRead(notifId);
      await reloadNotifications();
      if (link) {
        if (link.includes('inventory')) setActiveTab('inventory');
        else if (link.includes('orders')) setActiveTab('orders');
        else if (link.includes('products')) setActiveTab('products');
      }
      setIsNotifOpen(false);
    } catch (err: any) {
      console.error(err);
    }
  };

  const isReseller = currentUser?.role === 'RESELLER';

  return (
    <header className="h-16 border-b border-slate-800 bg-[#0a0a0a]/90 backdrop-blur-md sticky top-0 z-30 flex items-center justify-between px-4 sm:px-6">
      {/* Left Search Bar Trigger */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setIsCommandPaletteOpen(true)}
          className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg border border-slate-800 bg-white/5 text-slate-400 hover:border-slate-700 hover:text-slate-200 text-sm transition-all shadow-xs w-48 sm:w-64 md:w-80 group cursor-pointer"
        >
          <Search className="w-4 h-4 text-slate-500 group-hover:text-indigo-400 transition-colors" />
          <span className="text-xs font-normal">Search SKU, orders, products...</span>
          <kbd className="ml-auto hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-mono text-slate-500 bg-white/5 rounded border border-slate-700">
            ⌘K
          </kbd>
        </button>

        {isReseller ? (
          <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 bg-emerald-950/40 border border-emerald-800/60 rounded-full text-xs font-medium text-emerald-400">
            <Store className="w-3.5 h-3.5 text-emerald-400" />
            <span>Reseller Secure Workspace</span>
          </div>
        ) : (
          <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 bg-indigo-950/40 border border-indigo-800/60 rounded-full text-xs font-medium text-indigo-300">
            <Shield className="w-3.5 h-3.5 text-indigo-400" />
            <span>Enterprise Ops · BDT (৳) Engine</span>
          </div>
        )}
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Quick Add Menu (Admin Only) */}
        {!isReseller && (
          <div className="relative">
            <button
              onClick={() => setIsQuickAddOpen(!isQuickAddOpen)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white rounded-lg text-xs font-semibold transition-all shadow-md shadow-indigo-600/20 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Quick Action</span>
              <ChevronDown className="w-3 h-3 ml-0.5 opacity-80" />
            </button>

            {isQuickAddOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setIsQuickAddOpen(false)}
                />
                <div className="absolute right-0 mt-2 w-52 bg-[#121212] rounded-xl border border-slate-800 shadow-2xl z-50 p-1.5 animate-in fade-in zoom-in-95 duration-100">
                  <button
                    onClick={() => {
                      setIsQuickAddOpen(false);
                      if (onOpenProductModal) onOpenProductModal();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-300 hover:bg-white/5 hover:text-white rounded-lg text-left transition-colors cursor-pointer"
                  >
                    <Package className="w-4 h-4 text-indigo-400" />
                    <span>Add New Product</span>
                  </button>
                  <button
                    onClick={() => {
                      setIsQuickAddOpen(false);
                      if (onOpenOrderModal) onOpenOrderModal();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-300 hover:bg-white/5 hover:text-white rounded-lg text-left transition-colors cursor-pointer"
                  >
                    <ShoppingCart className="w-4 h-4 text-emerald-400" />
                    <span>Create Manual Order</span>
                  </button>
                  <button
                    onClick={() => {
                      setIsQuickAddOpen(false);
                      setActiveTab('import-export');
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-300 hover:bg-white/5 hover:text-white rounded-lg text-left transition-colors cursor-pointer"
                  >
                    <FileSpreadsheet className="w-4 h-4 text-amber-400" />
                    <span>Import Catalog CSV</span>
                  </button>
                  <button
                    onClick={() => {
                      setIsQuickAddOpen(false);
                      setActiveTab('resellers');
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-300 hover:bg-white/5 hover:text-white rounded-lg text-left transition-colors cursor-pointer"
                  >
                    <UserPlus className="w-4 h-4 text-blue-400" />
                    <span>Register Reseller</span>
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {/* Reseller Fast Order Button */}
        {isReseller && (
          <button
            onClick={() => {
              if (onOpenOrderModal) onOpenOrderModal();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white rounded-lg text-xs font-semibold transition-all shadow-md shadow-emerald-950/40 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Place Reseller Order</span>
          </button>
        )}

        {/* Live Role Switcher (Crucial for Instant Verification) */}
        <div className="relative">
          <button
            onClick={() => setIsRoleDropdownOpen(!isRoleDropdownOpen)}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-slate-800 bg-white/5 hover:bg-white/10 text-xs font-medium transition-colors cursor-pointer"
            title="Switch User Role to test Server-Side Financial Privacy & Views"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <div className="flex flex-col text-left">
              <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
                Simulating Role
              </span>
              <span className="font-semibold text-slate-200 max-w-[110px] sm:max-w-none truncate">
                {currentUser?.role.replace('_', ' ')}
              </span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 ml-1" />
          </button>

          {isRoleDropdownOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setIsRoleDropdownOpen(false)}
              />
              <div className="absolute right-0 mt-2 w-72 bg-[#121212] rounded-xl border border-slate-800 shadow-2xl z-50 p-2 animate-in fade-in zoom-in-95 duration-100">
                <div className="px-3 py-2 border-b border-slate-800 mb-1">
                  <div className="text-xs font-semibold text-white">
                    Switch Test Account / Role
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5 leading-tight">
                    Instantly test server authorization & cost-price masking.
                  </div>
                </div>

                <div className="space-y-1 max-h-80 overflow-y-auto">
                  {usersList.map(user => {
                    const isSelected = currentUser?.id === user.id;
                    return (
                      <button
                        key={user.id}
                        onClick={() => {
                          switchUser(user.id);
                          setIsRoleDropdownOpen(false);
                        }}
                        className={`w-full flex items-start gap-2.5 p-2 rounded-lg text-left text-xs transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-indigo-600/15 border border-indigo-500/30 text-white font-semibold'
                            : 'hover:bg-white/5 text-slate-300'
                        }`}
                      >
                        <img
                          src={user.avatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100'}
                          alt=""
                          className="w-7 h-7 rounded-full object-cover shrink-0 border border-slate-700"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <span className="font-medium truncate">{user.name}</span>
                            {isSelected && <Check className="w-3.5 h-3.5 text-indigo-400 shrink-0 ml-1" />}
                          </div>
                          <div className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                            <span className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${
                              user.role === 'RESELLER'
                                ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-800/40'
                                : 'bg-slate-800 text-slate-300'
                            }`}>
                              {user.role}
                            </span>
                            <span className="truncate">{user.email}</span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Notifications Popover */}
        <div className="relative">
          <button
            onClick={() => setIsNotifOpen(!isNotifOpen)}
            className="relative p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
              </span>
            )}
          </button>

          {isNotifOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setIsNotifOpen(false)} />
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-[#121212] rounded-xl border border-slate-800 shadow-2xl z-50 p-2 animate-in fade-in zoom-in-95 duration-100">
                <div className="flex items-center justify-between px-3 py-2 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-white">Notifications</span>
                    {unreadCount > 0 && (
                      <span className="px-1.5 py-0.5 text-[10px] font-bold bg-rose-950 text-rose-300 border border-rose-800/40 rounded-full">
                        {unreadCount} new
                      </span>
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <button
                      onClick={handleMarkAllRead}
                      className="text-[11px] text-indigo-400 hover:underline cursor-pointer"
                    >
                      Mark all as read
                    </button>
                  )}
                </div>

                <div className="max-h-72 overflow-y-auto divide-y divide-slate-800">
                  {notifications.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-500">No notifications</div>
                  ) : (
                    notifications.map(n => (
                      <div
                        key={n.id}
                        onClick={() => handleNotificationClick(n.id, n.link)}
                        className={`p-3 text-xs cursor-pointer hover:bg-white/5 transition-colors ${
                          !n.read ? 'bg-indigo-600/10 text-slate-200 font-medium' : 'opacity-80'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-white font-medium">{n.title}</span>
                          <span className="text-[10px] text-slate-500 shrink-0">
                            {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="text-slate-400 text-[11px] mt-1 leading-snug">{n.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>
    </header>
  );
};
