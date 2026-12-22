import React from 'react';
import { useApp } from '../../context/AppContext.js';
import {
  X,
  Download,
  Copy,
  ExternalLink,
  Lock,
  Boxes,
  TrendingUp,
  Tag,
  ShieldCheck,
  Building2,
  CheckCircle2
} from 'lucide-react';

export const ProductDetailDrawer: React.FC = () => {
  const { selectedProduct, setSelectedProduct, currentUser, inventoryMovements, showToast } = useApp();

  if (!selectedProduct) return null;

  const isPrivileged =
    currentUser?.role === 'SUPER_ADMIN' ||
    currentUser?.role === 'ADMIN' ||
    currentUser?.role === 'INVENTORY_MANAGER' ||
    currentUser?.role === 'FINANCE_MANAGER';

  const productMovements = (inventoryMovements || []).filter(m => m.productId === selectedProduct.id);

  const handleCopyDetails = () => {
    const text = `📦 ${selectedProduct.title}\nSKU: ${selectedProduct.sku}\nSelling Price: ৳${selectedProduct.sellingPrice.toLocaleString()}\n${selectedProduct.shortDescription || ''}\n\n${selectedProduct.description || ''}`;
    navigator.clipboard.writeText(text);
    showToast('Product details copied to clipboard!', 'success');
  };

  const handleDownloadImage = () => {
    const imgUrl = selectedProduct.primaryImage;
    if (!imgUrl) return;
    const a = document.createElement('a');
    a.href = imgUrl;
    a.download = `${selectedProduct.sku}-asset.webp`;
    a.target = '_blank';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast('Initiated high-resolution image asset download', 'info');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden animate-in fade-in duration-150">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-xs" onClick={() => setSelectedProduct(null)} />

      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md md:max-w-lg bg-[#121212] border-l border-slate-800 shadow-2xl flex flex-col">
          {/* Header */}
          <div className="p-5 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold px-2 py-0.5 bg-white/5 rounded border border-slate-700 text-slate-200">
                {selectedProduct.sku}
              </span>
              <span className="text-xs text-slate-400">{selectedProduct.categoryName}</span>
            </div>
            <button
              onClick={() => setSelectedProduct(null)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Image & Asset Download Bar */}
            <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-white/5 aspect-video group">
              <img
                src={selectedProduct.primaryImage || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800'}
                alt={selectedProduct.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-3 right-3 flex items-center gap-2">
                <button
                  onClick={handleDownloadImage}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-black/80 hover:bg-black text-white text-xs font-semibold rounded-lg shadow-lg backdrop-blur-md transition-all cursor-pointer border border-slate-700/50"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Image</span>
                </button>
              </div>
            </div>

            {/* Title & Copy Bar */}
            <div>
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-lg font-bold text-white leading-snug">
                  {selectedProduct.title}
                </h3>
                <button
                  onClick={handleCopyDetails}
                  className="shrink-0 p-2 rounded-lg border border-slate-800 hover:bg-white/10 text-slate-400 hover:text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer transition-colors"
                  title="Copy Title & Description for Resellers"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </button>
              </div>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                {selectedProduct.description || selectedProduct.shortDescription || 'No description provided.'}
              </p>
            </div>

            {/* Inventory Status Bar */}
            <div className="p-4 rounded-xl border border-slate-800 bg-white/5 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-300">Inventory Level</span>
                <span
                  className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                    selectedProduct.stockStatus === 'IN_STOCK'
                      ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-500/30'
                      : selectedProduct.stockStatus === 'LOW_STOCK'
                      ? 'bg-amber-950/60 text-amber-400 border border-amber-500/30'
                      : 'bg-rose-950/60 text-rose-400 border border-rose-500/30'
                  }`}
                >
                  {selectedProduct.stockStatus.replace('_', ' ')}
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-black text-white font-mono">
                  {selectedProduct.stockQuantity}
                </span>
                <span className="text-xs text-slate-400">units in warehouse</span>
              </div>
              <div className="text-[11px] text-slate-500">
                Minimum alert threshold: {selectedProduct.minStockThreshold} units
              </div>
            </div>

            {/* Pricing Matrix */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                Pricing Structure
              </h4>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl border border-slate-800 bg-white/5">
                  <div className="text-[11px] text-slate-400">Retail Selling Price</div>
                  <div className="text-base font-bold text-white mt-0.5 font-mono">
                    ৳{selectedProduct.sellingPrice.toLocaleString()}
                  </div>
                </div>

                <div className="p-3 rounded-xl border border-emerald-500/30 bg-emerald-950/20">
                  <div className="text-[11px] text-emerald-400 font-medium">
                    Reseller Base Price
                  </div>
                  <div className="text-base font-bold text-emerald-400 mt-0.5 font-mono">
                    ৳{selectedProduct.resellerPrice.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>

            {/* Privileged Admin Financial Privacy Layer */}
            {isPrivileged && (
              <div className="p-4 rounded-xl border border-amber-900/40 bg-amber-950/20 space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-400">
                  <Lock className="w-3.5 h-3.5 text-amber-400" />
                  <span>Admin Financial Layer (Strictly hidden from Reseller API)</span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400">Cost Price:</span>
                    <div className="font-bold text-white font-mono">
                      ৳{selectedProduct.costPrice?.toLocaleString() || 0}
                    </div>
                  </div>

                  <div>
                    <span className="text-slate-400">Net Profit Per Unit:</span>
                    <div className="font-bold text-emerald-400 font-mono">
                      ৳{selectedProduct.profit?.toLocaleString() || 0} ({selectedProduct.marginPercentage}%)
                    </div>
                  </div>
                </div>

                {selectedProduct.supplier && (
                  <div className="text-xs pt-2 border-t border-amber-900/50">
                    <span className="text-slate-400">Supplier: </span>
                    <span className="font-medium text-slate-200">{selectedProduct.supplier}</span>
                  </div>
                )}

                {selectedProduct.internalNotes && (
                  <div className="text-xs">
                    <span className="text-slate-400">Internal Note: </span>
                    <span className="text-slate-300">{selectedProduct.internalNotes}</span>
                  </div>
                )}
              </div>
            )}

            {/* Stock Movement Log for this SKU */}
            {isPrivileged && (
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Boxes className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Recent Stock History</span>
                </h4>

                {productMovements.length === 0 ? (
                  <div className="p-4 text-center text-xs text-slate-500 border border-slate-800 rounded-xl">
                    No movements recorded yet.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {productMovements.map(m => (
                      <div
                        key={m.id}
                        className="p-2.5 rounded-lg border border-slate-800 bg-white/5 text-xs flex items-center justify-between"
                      >
                        <div>
                          <div className="font-semibold text-slate-200">{m.reason}</div>
                          <div className="text-[10px] text-slate-400">
                            {new Date(m.timestamp).toLocaleDateString()} by {m.userName}
                          </div>
                        </div>
                        <span
                          className={`font-mono font-bold ${
                            m.changeQuantity > 0 ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {m.changeQuantity > 0 ? `+${m.changeQuantity}` : m.changeQuantity}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
