import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.js';
import { Product } from '../../types.js';
import { api } from '../../lib/api.js';
import {
  Boxes,
  ArrowDownRight,
  ArrowUpRight,
  RotateCcw,
  Plus,
  Minus,
  Search,
  AlertTriangle,
  History,
  CheckCircle2,
  X
} from 'lucide-react';

export const InventoryView: React.FC = () => {
  const {
    products,
    inventoryMovements,
    reloadProducts,
    reloadInventory,
    currentUser,
    showToast
  } = useApp();

  const [activeTab, setActiveTab] = useState<'stocks' | 'movements'>('stocks');
  const [searchQuery, setSearchQuery] = useState('');
  const [adjustModalProduct, setAdjustModalProduct] = useState<Product | null>(null);

  // Adjustment Modal State
  const [adjustmentType, setAdjustmentType] = useState<'PURCHASE_RECEIVED' | 'DAMAGE' | 'MANUAL_CORRECTION' | 'RETURN'>('PURCHASE_RECEIVED');
  const [adjustmentQty, setAdjustmentQty] = useState<number>(10);
  const [adjustmentReason, setAdjustmentReason] = useState('Supplier shipment batch received');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const filteredProducts = (products || []).filter(
    p =>
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const lowStockProducts = (products || []).filter(p => p.stockStatus === 'LOW_STOCK' || p.stockStatus === 'OUT_OF_STOCK');
  const totalUnits = (products || []).reduce((acc, p) => acc + p.stockQuantity, 0);
  const totalCostValuation = (products || []).reduce((acc, p) => acc + (p.costPrice || 0) * p.stockQuantity, 0);
  const totalRetailValuation = (products || []).reduce((acc, p) => acc + p.sellingPrice * p.stockQuantity, 0);

  const handleOpenAdjust = (p: Product, defaultType: 'PURCHASE_RECEIVED' | 'DAMAGE' | 'MANUAL_CORRECTION' = 'PURCHASE_RECEIVED') => {
    setAdjustModalProduct(p);
    setAdjustmentType(defaultType);
    setAdjustmentQty(defaultType === 'DAMAGE' ? -1 : 10);
    setAdjustmentReason(defaultType === 'DAMAGE' ? 'Damaged in warehouse bin' : 'Shipment intake received');
  };

  const handleSaveAdjustment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustModalProduct) return;

    try {
      setIsSubmitting(true);
      const stockType = Number(adjustmentQty) >= 0 ? 'STOCK_IN' : 'STOCK_OUT';
      await api.adjustStock(
        adjustModalProduct.id,
        stockType,
        Math.abs(Number(adjustmentQty)),
        `[${adjustmentType}] ${adjustmentReason}`
      );

      showToast(`Stock updated for ${adjustModalProduct.sku}`, 'success');
      await reloadProducts();
      await reloadInventory();
      setAdjustModalProduct(null);
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <Boxes className="w-5 h-5 text-indigo-400" />
            <span>Warehouse Inventory & Stock Valuation</span>
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time stock levels, movement audit trails, minimum thresholds, and financial valuation.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border border-slate-800 bg-[#121212] p-0.5 text-xs font-semibold">
            <button
              onClick={() => setActiveTab('stocks')}
              className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                activeTab === 'stocks'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Current Stock
            </button>
            <button
              onClick={() => setActiveTab('movements')}
              className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                activeTab === 'movements'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Stock Movement History
            </button>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl border border-slate-800 bg-[#121212]">
          <div className="text-xs text-slate-400">Total Units in Stock</div>
          <div className="text-2xl font-black text-white font-mono mt-1">
            {totalUnits.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">{products.length} distinct SKU variants</div>
        </div>

        <div className="p-4 rounded-xl border border-amber-900/60 bg-amber-950/20">
          <div className="text-xs text-amber-400 font-semibold flex items-center justify-between">
            <span>Low Stock Alerts</span>
            <AlertTriangle className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-amber-300 font-mono mt-1">
            {lowStockProducts.length}
          </div>
          <div className="text-[11px] text-amber-400/80 mt-1">Below minimum threshold</div>
        </div>

        <div className="p-4 rounded-xl border border-slate-800 bg-[#121212]">
          <div className="text-xs text-slate-400">Cost Valuation</div>
          <div className="text-2xl font-black text-indigo-400 font-mono mt-1">
            ৳{totalCostValuation.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Total invested capital</div>
        </div>

        <div className="p-4 rounded-xl border border-slate-800 bg-[#121212]">
          <div className="text-xs text-slate-400">Retail Market Value</div>
          <div className="text-2xl font-black text-emerald-400 font-mono mt-1">
            ৳{totalRetailValuation.toLocaleString()}
          </div>
          <div className="text-[11px] text-emerald-400/80 mt-1">
            Potential margin: ৳{(totalRetailValuation - totalCostValuation).toLocaleString()}
          </div>
        </div>
      </div>

      {/* Main Tab Content */}
      {activeTab === 'stocks' ? (
        <div className="space-y-4">
          <div className="p-3 rounded-xl border border-slate-800 bg-[#121212] flex items-center justify-between gap-3 shadow-xs">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search SKU code or product title..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-800 bg-white/5 text-slate-200 placeholder-slate-500 outline-none focus:ring-2 focus:ring-indigo-600"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#121212] overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-white/5 border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="py-3 px-4">Product / SKU</th>
                    <th className="py-3 px-4 text-center">Threshold</th>
                    <th className="py-3 px-4 text-center">Available Stock</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-right">Cost Value</th>
                    <th className="py-3 px-4 text-right">Adjust Stock</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-800/80">
                  {filteredProducts.map(p => (
                    <tr key={p.id} className="hover:bg-white/5 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.primaryImage || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100'}
                            alt=""
                            className="w-9 h-9 rounded-lg object-cover bg-slate-900 border border-slate-700"
                          />
                          <div>
                            <div className="font-bold text-white">{p.title}</div>
                            <div className="text-[11px] font-mono text-slate-400">{p.sku}</div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4 text-center font-mono text-slate-400">
                        {p.minStockThreshold} min
                      </td>

                      <td className="py-3 px-4 text-center font-mono font-bold text-sm text-white">
                        {p.stockQuantity}
                      </td>

                      <td className="py-3 px-4 text-center">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                            p.stockStatus === 'IN_STOCK'
                              ? 'bg-emerald-950/60 text-emerald-400 border-emerald-800/40'
                              : p.stockStatus === 'LOW_STOCK'
                              ? 'bg-amber-950/60 text-amber-400 border-amber-800/40'
                              : 'bg-rose-950/60 text-rose-400 border-rose-800/40'
                          }`}
                        >
                          {p.stockStatus.replace('_', ' ')}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-right font-mono text-slate-300 font-semibold">
                        ৳{((p.costPrice || 0) * p.stockQuantity).toLocaleString()}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenAdjust(p, 'PURCHASE_RECEIVED')}
                            className="px-2.5 py-1 bg-emerald-950/60 text-emerald-300 border border-emerald-800/60 rounded-lg text-xs font-semibold hover:bg-emerald-900/60 cursor-pointer flex items-center gap-1"
                            title="Stock In / Received"
                          >
                            <Plus className="w-3 h-3" />
                            <span>Stock In</span>
                          </button>
                          <button
                            onClick={() => handleOpenAdjust(p, 'DAMAGE')}
                            className="px-2.5 py-1 bg-rose-950/60 text-rose-300 border border-rose-800/60 rounded-lg text-xs font-semibold hover:bg-rose-900/60 cursor-pointer flex items-center gap-1"
                            title="Stock Out / Damage / Loss"
                          >
                            <Minus className="w-3 h-3" />
                            <span>Damage</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        /* Stock Movement Log Table */
        <div className="rounded-2xl border border-slate-800 bg-[#121212] overflow-hidden shadow-xs">
          <div className="p-4 border-b border-slate-800 flex items-center justify-between">
            <h2 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <History className="w-4 h-4 text-indigo-400" />
              <span>Full Stock Movement Ledger</span>
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-white/5 border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3 px-4">Date & Time</th>
                  <th className="py-3 px-4">SKU / Product</th>
                  <th className="py-3 px-4">Adjustment Type</th>
                  <th className="py-3 px-4 text-center">Change Qty</th>
                  <th className="py-3 px-4 text-center">Balance</th>
                  <th className="py-3 px-4">Reason / Notes</th>
                  <th className="py-3 px-4">Operator</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-800/80">
                {(inventoryMovements || []).map(m => (
                  <tr key={m.id} className="hover:bg-white/5 transition-colors">
                    <td className="py-3 px-4 text-slate-400 font-mono text-[11px]">
                      {new Date(m.timestamp).toLocaleDateString()} {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-mono font-bold text-slate-200">{m.productSku}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 border border-slate-700 text-slate-300">
                        {m.type}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center font-mono font-bold">
                      <span className={m.changeQuantity > 0 ? 'text-emerald-400' : 'text-rose-400'}>
                        {m.changeQuantity > 0 ? `+${m.changeQuantity}` : m.changeQuantity}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center font-mono font-semibold text-white">
                      {m.newQuantity}
                    </td>
                    <td className="py-3 px-4 text-slate-300">{m.reason}</td>
                    <td className="py-3 px-4 text-slate-400">{m.userName}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Adjust Stock Modal */}
      {adjustModalProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
          <div className="fixed inset-0" onClick={() => setAdjustModalProduct(null)} />

          <div className="relative w-full max-w-md bg-[#121212] border border-slate-800 rounded-2xl shadow-2xl overflow-hidden z-10">
            <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white">
                  Adjust Inventory Stock
                </h3>
                <div className="text-xs text-slate-400 font-mono mt-0.5">
                  {adjustModalProduct.sku} - {adjustModalProduct.title}
                </div>
              </div>
              <button
                onClick={() => setAdjustModalProduct(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveAdjustment} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Adjustment Type
                </label>
                <select
                  value={adjustmentType}
                  onChange={e => setAdjustmentType(e.target.value as any)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-700 bg-white/5 text-white outline-none focus:ring-2 focus:ring-indigo-600 cursor-pointer"
                >
                  <option value="PURCHASE_RECEIVED" className="bg-[#121212]">Purchase Received (Stock In)</option>
                  <option value="DAMAGE" className="bg-[#121212]">Damage / Lost / Expired (Stock Out)</option>
                  <option value="MANUAL_CORRECTION" className="bg-[#121212]">Manual Count Correction</option>
                  <option value="RETURN" className="bg-[#121212]">Customer Return Restock</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Change Quantity (Units)
                </label>
                <input
                  type="number"
                  required
                  value={adjustmentQty}
                  onChange={e => setAdjustmentQty(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono font-bold rounded-lg border border-slate-700 bg-white/5 text-white outline-none focus:ring-2 focus:ring-indigo-600"
                />
                <div className="text-[11px] text-slate-400 mt-1 flex justify-between">
                  <span>Current: {adjustModalProduct.stockQuantity}</span>
                  <span className="font-bold text-white">
                    Resulting: {adjustModalProduct.stockQuantity + Number(adjustmentQty)} units
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Reason & Documentation *
                </label>
                <input
                  type="text"
                  required
                  value={adjustmentReason}
                  onChange={e => setAdjustmentReason(e.target.value)}
                  placeholder="e.g. PO-8921 supplier delivery"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-700 bg-white/5 text-white placeholder-slate-500 outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAdjustModalProduct(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg shadow-md shadow-indigo-600/20 cursor-pointer"
                >
                  {isSubmitting ? 'Saving...' : 'Apply Stock Change'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
