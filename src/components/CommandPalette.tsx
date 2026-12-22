import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext.js';
import { Search, Package, ShoppingCart, Users, Users2, X, ArrowRight, CornerDownLeft } from 'lucide-react';
import { api } from '../lib/api.js';
import { Product, Order, Customer, Reseller } from '../types.js';

export const CommandPalette: React.FC = () => {
  const {
    isCommandPaletteOpen,
    setIsCommandPaletteOpen,
    setActiveTab,
    setSelectedProduct,
    setSelectedOrder
  } = useApp();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<{
    products: Product[];
    orders: Order[];
    customers: Customer[];
    resellers: Reseller[];
  }>({ products: [], orders: [], customers: [], resellers: [] });
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    if (!isCommandPaletteOpen) {
      setQuery('');
      setResults({ products: [], orders: [], customers: [], resellers: [] });
      return;
    }

    const handler = setTimeout(async () => {
      if (query.trim().length >= 2) {
        setIsSearching(true);
        try {
          const res = await api.search(query);
          setResults(res.results);
        } catch (err) {
          console.error(err);
        } finally {
          setIsSearching(false);
        }
      } else {
        setResults({ products: [], orders: [], customers: [], resellers: [] });
      }
    }, 200);

    return () => clearTimeout(handler);
  }, [query, isCommandPaletteOpen]);

  if (!isCommandPaletteOpen) return null;

  const totalResults =
    results.products.length +
    results.orders.length +
    results.customers.length +
    results.resellers.length;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-100">
      <div
        className="fixed inset-0"
        onClick={() => setIsCommandPaletteOpen(false)}
      />

      <div className="relative w-full max-w-2xl bg-[#121212] border border-slate-800 rounded-2xl shadow-2xl overflow-hidden z-10 flex flex-col max-h-[80vh]">
        {/* Search Header */}
        <div className="flex items-center px-4 py-3.5 border-b border-slate-800 gap-3">
          <Search className="w-5 h-5 text-slate-500 shrink-0" />
          <input
            type="text"
            placeholder="Type a command, SKU, product title, order number, or customer phone..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            autoFocus
            className="flex-1 bg-transparent text-sm text-white placeholder-slate-500 outline-none"
          />
          <button
            onClick={() => setIsCommandPaletteOpen(false)}
            className="p-1 text-slate-400 hover:text-white rounded-md hover:bg-white/5 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-4">
          {query.trim().length < 2 && (
            <div className="p-4 text-center text-xs text-slate-500">
              Type at least 2 characters to search across products, orders, inventory, customers, and partners.
            </div>
          )}

          {isSearching && (
            <div className="p-6 text-center text-xs text-slate-400 animate-pulse">
              Searching database...
            </div>
          )}

          {!isSearching && query.trim().length >= 2 && totalResults === 0 && (
            <div className="p-8 text-center text-xs text-slate-500">
              No matching products, orders, or records found for &quot;{query}&quot;.
            </div>
          )}

          {/* Products */}
          {results.products.length > 0 && (
            <div>
              <div className="px-2 pb-1 text-[11px] font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <Package className="w-3.5 h-3.5" />
                <span>Products ({results.products.length})</span>
              </div>
              <div className="space-y-1">
                {results.products.map(p => (
                  <button
                    key={p.id}
                    onClick={() => {
                      setSelectedProduct(p);
                      setActiveTab('products');
                      setIsCommandPaletteOpen(false);
                    }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-white/5 text-left transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={p.primaryImage || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100'}
                        alt=""
                        className="w-9 h-9 rounded-lg object-cover bg-slate-900 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-200 truncate group-hover:text-indigo-400 transition-colors">
                          {p.title}
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono flex items-center gap-2 mt-0.5">
                          <span className="bg-slate-800 px-1.5 py-0.5 rounded text-[10px] text-slate-300">
                            {p.sku}
                          </span>
                          <span>৳{p.sellingPrice.toLocaleString()}</span>
                          <span className={p.stockQuantity > 0 ? 'text-emerald-400' : 'text-rose-400'}>
                            {p.stockQuantity} in stock
                          </span>
                        </div>
                      </div>
                    </div>
                    <CornerDownLeft className="w-4 h-4 text-slate-600 group-hover:text-slate-300 transition-colors shrink-0 ml-2" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Orders */}
          {results.orders.length > 0 && (
            <div>
              <div className="px-2 pb-1 text-[11px] font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <ShoppingCart className="w-3.5 h-3.5" />
                <span>Orders ({results.orders.length})</span>
              </div>
              <div className="space-y-1">
                {results.orders.map(o => (
                  <button
                    key={o.id}
                    onClick={() => {
                      setSelectedOrder(o);
                      setActiveTab('orders');
                      setIsCommandPaletteOpen(false);
                    }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-white/5 text-left transition-colors cursor-pointer group"
                  >
                    <div>
                      <div className="text-xs font-semibold text-slate-200 font-mono group-hover:text-indigo-400 transition-colors">
                        {o.orderNumber}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {o.customerName} · {o.customerPhone} ({o.customerDistrict})
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-bold text-white">৳{o.totalAmount.toLocaleString()}</div>
                      <span className="text-[10px] uppercase font-bold text-slate-400">{o.orderStatus}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Customers */}
          {results.customers.length > 0 && (
            <div>
              <div className="px-2 pb-1 text-[11px] font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" />
                <span>Customers ({results.customers.length})</span>
              </div>
              <div className="space-y-1">
                {results.customers.map(c => (
                  <button
                    key={c.id}
                    onClick={() => {
                      setActiveTab('customers');
                      setIsCommandPaletteOpen(false);
                    }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-white/5 text-left transition-colors cursor-pointer group"
                  >
                    <div>
                      <div className="text-xs font-semibold text-slate-200 group-hover:text-indigo-400">
                        {c.name}
                      </div>
                      <div className="text-[11px] text-slate-400">{c.phone} · {c.district} ({c.area})</div>
                    </div>
                    <div className="text-xs font-mono text-slate-300">{c.totalOrders} Orders</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Resellers */}
          {results.resellers.length > 0 && (
            <div>
              <div className="px-2 pb-1 text-[11px] font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <Users2 className="w-3.5 h-3.5" />
                <span>Resellers ({results.resellers.length})</span>
              </div>
              <div className="space-y-1">
                {results.resellers.map(r => (
                  <button
                    key={r.id}
                    onClick={() => {
                      setActiveTab('resellers');
                      setIsCommandPaletteOpen(false);
                    }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-white/5 text-left transition-colors cursor-pointer group"
                  >
                    <div>
                      <div className="text-xs font-semibold text-slate-200 group-hover:text-indigo-400">
                        {r.businessName}
                      </div>
                      <div className="text-[11px] text-slate-400">{r.name} · {r.phone} · {r.district}</div>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 bg-indigo-950/80 text-indigo-300 border border-indigo-800/40 rounded">
                      {r.pricingTier} TIER
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 bg-[#0f0f0f] border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-500 font-mono">
          <span>Navigate with mouse or keys</span>
          <span>ESC to close</span>
        </div>
      </div>
    </div>
  );
};
