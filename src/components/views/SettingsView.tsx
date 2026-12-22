import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.js';
import { api } from '../../lib/api.js';
import {
  Settings as SettingsIcon,
  Shield,
  DollarSign,
  Truck,
  Database,
  Lock,
  CheckCircle2,
  Sliders,
  AlertCircle
} from 'lucide-react';

export const SettingsView: React.FC = () => {
  const { settings, reloadSettings, showToast } = useApp();

  const [formData, setFormData] = useState({
    defaultInsideDhakaDeliveryFee: settings?.defaultInsideDhakaDeliveryFee || 70,
    defaultOutsideDhakaDeliveryFee: settings?.defaultOutsideDhakaDeliveryFee || 130,
    allowNegativeInventory: settings?.allowNegativeInventory || false,
    resellerAutoApproval: settings?.resellerAutoApproval || true,
    currency: 'BDT',
    timezone: 'Asia/Dhaka'
  });

  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSaving(true);
      await api.updateSettings(formData);
      await reloadSettings();
      showToast('System and logistics configurations saved!', 'success');
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const rolesMatrix = [
    { role: 'SUPER_ADMIN', catalog: 'Full Access', costPrice: '✅ Unrestricted', profit: '✅ Unrestricted', orders: 'Full Access', inventory: 'Full Access', resellers: 'Full Access' },
    { role: 'ADMIN', catalog: 'Full Access', costPrice: '✅ View & Edit', profit: '✅ View & Edit', orders: 'Full Access', inventory: 'Full Access', resellers: 'Full Access' },
    { role: 'INVENTORY_MANAGER', catalog: 'View & Edit Stock', costPrice: '❌ Masked (0)', profit: '❌ Masked (0)', orders: 'Read Only', inventory: 'Full Adjustments', resellers: 'No Access' },
    { role: 'ORDER_MANAGER', catalog: 'View Catalog', costPrice: '❌ Masked (0)', profit: '❌ Masked (0)', orders: 'Dispatch & Courier', inventory: 'Read Stock', resellers: 'Read Resellers' },
    { role: 'FINANCE_MANAGER', catalog: 'View Catalog', costPrice: '✅ View Only', profit: '✅ View Only', orders: 'View & Invoices', inventory: 'Read Valuation', resellers: 'Approve Payouts' },
    { role: 'RESELLER', catalog: 'Wholesale Catalog', costPrice: '🔒 STRIPPED AT API', profit: '🔒 STRIPPED AT API', orders: 'Own Orders Only', inventory: 'In Stock Only', resellers: 'Own Earnings Only' }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
          <SettingsIcon className="w-5 h-5 text-indigo-400" />
          <span>System Settings & RBAC Access Matrix</span>
        </h1>
        <p className="text-xs text-slate-400 mt-0.5">
          Configure localized delivery rates, warehouse inventory policies, and inspect authorization matrices.
        </p>
      </div>

      {/* Settings Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 space-y-4">
          <form
            onSubmit={handleSave}
            className="p-5 rounded-2xl border border-slate-800 bg-[#121212] space-y-4 shadow-xs"
          >
            <h2 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-800 pb-2">
              <Truck className="w-4 h-4 text-indigo-400" />
              <span>Bangladesh Delivery & Pricing Defaults</span>
            </h2>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Inside Dhaka Delivery (৳)
                </label>
                <input
                  type="number"
                  value={formData.defaultInsideDhakaDeliveryFee}
                  onChange={e => setFormData({ ...formData, defaultInsideDhakaDeliveryFee: Number(e.target.value) })}
                  className="w-full px-3 py-2 text-sm font-mono font-bold rounded-lg border border-slate-700 bg-white/5 text-white outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Outside Dhaka Delivery (৳)
                </label>
                <input
                  type="number"
                  value={formData.defaultOutsideDhakaDeliveryFee}
                  onChange={e => setFormData({ ...formData, defaultOutsideDhakaDeliveryFee: Number(e.target.value) })}
                  className="w-full px-3 py-2 text-sm font-mono font-bold rounded-lg border border-slate-700 bg-white/5 text-white outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  System Currency
                </label>
                <input
                  type="text"
                  disabled
                  value="BDT (৳ Bangladeshi Taka)"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-800 bg-white/5 text-slate-400 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  System Timezone
                </label>
                <input
                  type="text"
                  disabled
                  value="Asia/Dhaka (GMT+6)"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-800 bg-white/5 text-slate-400 font-mono"
                />
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-slate-800">
              <label className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.allowNegativeInventory}
                  onChange={e => setFormData({ ...formData, allowNegativeInventory: e.target.checked })}
                  className="rounded border-slate-700 bg-white/5 text-indigo-600"
                />
                <span>
                  <strong className="text-white">Allow Negative Inventory:</strong> Allow placing orders even if current stock is 0 (backorder mode).
                </span>
              </label>

              <label className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.resellerAutoApproval}
                  onChange={e => setFormData({ ...formData, resellerAutoApproval: e.target.checked })}
                  className="rounded border-slate-700 bg-white/5 text-indigo-600"
                />
                <span>
                  <strong className="text-white">Auto-Approve Reseller Signups:</strong> Automatically grant Standard Tier on registration.
                </span>
              </label>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={isSaving}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold transition-all cursor-pointer shadow-md shadow-indigo-600/20"
              >
                {isSaving ? 'Saving...' : 'Save Configuration'}
              </button>
            </div>
          </form>
        </div>

        {/* Server & Architecture Info */}
        <div className="lg:col-span-6 space-y-4">
          <div className="p-5 rounded-2xl border border-slate-800 bg-[#121212] space-y-3 shadow-xs">
            <h2 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <Database className="w-4 h-4 text-emerald-400" />
              <span>Vercel / Cloud Architecture Health</span>
            </h2>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between p-2 rounded-lg bg-white/5">
                <span className="text-slate-400">API Runtime:</span>
                <span className="font-mono font-semibold text-white">Node.js Serverless Express</span>
              </div>
              <div className="flex justify-between p-2 rounded-lg bg-white/5">
                <span className="text-slate-400">Database Engine:</span>
                <span className="font-mono font-semibold text-emerald-400">PostgreSQL + Prisma Ready</span>
              </div>
              <div className="flex justify-between p-2 rounded-lg bg-white/5">
                <span className="text-slate-400">Media CDN Storage:</span>
                <span className="font-mono font-semibold text-indigo-400">Cloudflare R2 / AWS S3 Pipeline</span>
              </div>
              <div className="flex justify-between p-2 rounded-lg bg-white/5">
                <span className="text-slate-400">Financial Data Shield:</span>
                <span className="font-mono font-semibold text-emerald-400">Enforced at Server API Layer</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* RBAC Matrix Table */}
      <div className="rounded-2xl border border-slate-800 bg-[#121212] overflow-hidden shadow-xs">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <h2 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Lock className="w-4 h-4 text-amber-400" />
            <span>Role-Based Financial Authorization Matrix</span>
          </h2>
          <span className="text-[11px] text-slate-400">Strictly enforced server-side</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-white/5 border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3 px-4">User Role</th>
                <th className="py-3 px-4">Product Catalog</th>
                <th className="py-3 px-4">Cost Price Access</th>
                <th className="py-3 px-4">Profit & Margin</th>
                <th className="py-3 px-4">Orders & Dispatch</th>
                <th className="py-3 px-4">Inventory Operations</th>
                <th className="py-3 px-4">Reseller Directory</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800/80">
              {rolesMatrix.map((r, i) => (
                <tr key={i} className="hover:bg-white/5 transition-colors">
                  <td className="py-3 px-4 font-bold text-white font-mono">
                    {r.role}
                  </td>
                  <td className="py-3 px-4 text-slate-300">{r.catalog}</td>
                  <td className="py-3 px-4 font-semibold text-slate-200">{r.costPrice}</td>
                  <td className="py-3 px-4 font-semibold text-slate-200">{r.profit}</td>
                  <td className="py-3 px-4 text-slate-300">{r.orders}</td>
                  <td className="py-3 px-4 text-slate-300">{r.inventory}</td>
                  <td className="py-3 px-4 text-slate-300">{r.resellers}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
