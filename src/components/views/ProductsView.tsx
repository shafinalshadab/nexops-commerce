import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.js';
import { Product } from '../../types.js';
import {
  Package,
  Search,
  Filter,
  Plus,
  Edit,
  Download,
  Copy,
  ExternalLink,
  Lock,
  Eye,
  SlidersHorizontal,
  FileSpreadsheet,
  AlertTriangle,
  Boxes,
  CheckCircle2,
  Share2
} from 'lucide-react';

export const ProductsView: React.FC<{
  onOpenProductModal: () => void;
  onEditProduct: (product: Product) => void;
  onOpenOrderModal: () => void;
}> = ({ onOpenProductModal, onEditProduct, onOpenOrderModal }) => {
  const {
    products,
    currentUser,
    setSelectedProduct,
    setActiveTab,
    showToast
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedStockStatus, setSelectedStockStatus] = useState('ALL');

  const isReseller = currentUser?.role === 'RESELLER';
  const isPrivileged =
    currentUser?.role === 'SUPER_ADMIN' ||
    currentUser?.role === 'ADMIN' ||
    currentUser?.role === 'INVENTORY_MANAGER' ||
    currentUser?.role === 'FINANCE_MANAGER';

  // Filter products
  const filteredProducts = (products || []).filter(p => {
    const matchesSearch =
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.brandName && p.brandName.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCategory =
      selectedCategory === 'ALL' || p.categoryId === selectedCategory;

    const matchesStock =
      selectedStockStatus === 'ALL' || p.stockStatus === selectedStockStatus;

    return matchesSearch && matchesCategory && matchesStock;
  });

  const handleCopyDetails = (p: Product) => {
    const text = `📦 ${p.title}\nSKU: ${p.sku}\nSelling Price: ৳${p.sellingPrice.toLocaleString()}\n${p.shortDescription || ''}\n\n${p.description || ''}`;
    navigator.clipboard.writeText(text);
    showToast(`Copied details for ${p.sku}!`, 'success');
  };

  const handleDownloadAsset = (p: Product) => {
    const imgUrl = p.primaryImage;
    if (!imgUrl) return;
    const a = document.createElement('a');
    a.href = imgUrl;
    a.download = `${p.sku}-catalog-asset.webp`;
    a.target = '_blank';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast(`Downloaded high-res media asset for ${p.sku}`, 'info');
  };

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <Package className="w-5 h-5 text-indigo-400" />
            <span>{isReseller ? 'Product Catalog & Reseller Pricing' : 'Product & Catalog Management'}</span>
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            {isReseller
              ? 'Access wholesale inventory, high-res download assets, and submit direct customer orders.'
              : 'Enterprise multi-tier pricing, SKU tracking, stock thresholds, and digital assets.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {!isReseller && (
            <>
              <button
                onClick={() => setActiveTab('import-export')}
                className="px-3 py-2 rounded-lg border border-slate-800 bg-[#121212] hover:bg-white/5 text-xs font-semibold text-slate-300 flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                <span>CSV Import / Export</span>
              </button>

              <button
                onClick={onOpenProductModal}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-md shadow-indigo-600/20"
              >
                <Plus className="w-4 h-4" />
                <span>Add Product</span>
              </button>
            </>
          )}

          {isReseller && (
            <button
              onClick={onOpenOrderModal}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-md shadow-emerald-950/40"
            >
              <Plus className="w-4 h-4" />
              <span>Place Reseller Order</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="p-3 rounded-xl border border-slate-800 bg-[#121212] flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-xs">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by SKU code, product title, brand..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-800 bg-white/5 text-slate-200 placeholder-slate-500 outline-none focus:ring-2 focus:ring-indigo-600"
          />
        </div>

        {/* Filter Dropdowns */}
        <div className="flex items-center gap-2">
          <select
            value={selectedCategory}
            onChange={e => setSelectedCategory(e.target.value)}
            className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-800 bg-white/5 text-slate-200 outline-none focus:ring-2 focus:ring-indigo-600 cursor-pointer"
          >
            <option value="ALL" className="bg-[#121212]">All Categories</option>
            <option value="cat-1" className="bg-[#121212]">Smart Electronics & Audio</option>
            <option value="cat-2" className="bg-[#121212]">Fashion & Leather</option>
            <option value="cat-3" className="bg-[#121212]">Home & Kitchen</option>
            <option value="cat-4" className="bg-[#121212]">Personal Care</option>
            <option value="cat-5" className="bg-[#121212]">Mobile Accessories</option>
          </select>

          <select
            value={selectedStockStatus}
            onChange={e => setSelectedStockStatus(e.target.value)}
            className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-800 bg-white/5 text-slate-200 outline-none focus:ring-2 focus:ring-indigo-600 cursor-pointer"
          >
            <option value="ALL" className="bg-[#121212]">All Stock Statuses</option>
            <option value="IN_STOCK" className="bg-[#121212]">In Stock</option>
            <option value="LOW_STOCK" className="bg-[#121212]">Low Stock</option>
            <option value="OUT_OF_STOCK" className="bg-[#121212]">Out of Stock</option>
          </select>
        </div>
      </div>

      {/* Products Data Table */}
      <div className="rounded-2xl border border-slate-800 bg-[#121212] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-white/5 border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3 px-4">Product / SKU</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Inventory Status</th>
                <th className="py-3 px-4 text-right">Retail Price</th>
                <th className="py-3 px-4 text-right">Reseller Price</th>
                {isPrivileged && <th className="py-3 px-4 text-right">Cost / Profit</th>}
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800/80">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500">
                    No products found matching your filter criteria.
                  </td>
                </tr>
              ) : (
                filteredProducts.map(p => (
                  <tr
                    key={p.id}
                    className="hover:bg-white/5 transition-colors group"
                  >
                    {/* Title & SKU & Image */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.primaryImage || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100'}
                          alt=""
                          className="w-10 h-10 rounded-lg object-cover bg-slate-900 shrink-0 border border-slate-700"
                        />
                        <div className="min-w-0">
                          <button
                            onClick={() => setSelectedProduct(p)}
                            className="font-bold text-white hover:text-indigo-400 text-left line-clamp-1 cursor-pointer transition-colors"
                          >
                            {p.title}
                          </button>
                          <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-400 font-mono">
                            <span className="bg-slate-800 px-1.5 py-0.2 rounded text-slate-300">
                              {p.sku}
                            </span>
                            <span>{p.brandName}</span>
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="py-3 px-4 text-slate-400 font-medium">
                      {p.categoryName}
                    </td>

                    {/* Stock Status */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                            p.stockStatus === 'IN_STOCK'
                              ? 'bg-emerald-950/60 text-emerald-400 border-emerald-800/40'
                              : p.stockStatus === 'LOW_STOCK'
                              ? 'bg-amber-950/60 text-amber-400 border-amber-800/40'
                              : 'bg-rose-950/60 text-rose-400 border-rose-800/40'
                          }`}
                        >
                          {p.stockQuantity} in stock
                        </span>
                      </div>
                    </td>

                    {/* Selling Retail Price */}
                    <td className="py-3 px-4 text-right font-mono font-bold text-white">
                      ৳{p.sellingPrice.toLocaleString()}
                    </td>

                    {/* Reseller Price */}
                    <td className="py-3 px-4 text-right font-mono font-bold text-emerald-400">
                      ৳{p.resellerPrice.toLocaleString()}
                      {isReseller && (
                        <div className="text-[10px] text-emerald-400 font-normal">
                          Earn ৳{p.sellingPrice - p.resellerPrice}/unit
                        </div>
                      )}
                    </td>

                    {/* Cost & Profit (Admin Locked) */}
                    {isPrivileged && (
                      <td className="py-3 px-4 text-right font-mono">
                        <div className="text-slate-500 text-[11px]">Cost: ৳{p.costPrice?.toLocaleString() || 0}</div>
                        <div className="font-bold text-emerald-400">
                          +৳{p.profit?.toLocaleString() || 0} ({p.marginPercentage}%)
                        </div>
                      </td>
                    )}

                    {/* Action buttons */}
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* Download High-Res Image button */}
                        <button
                          onClick={() => handleDownloadAsset(p)}
                          className="p-1.5 rounded-lg border border-slate-700 hover:bg-white/10 text-slate-300 cursor-pointer"
                          title="Download High-Res Image (Company CDN)"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>

                        {/* Copy details */}
                        <button
                          onClick={() => handleCopyDetails(p)}
                          className="p-1.5 rounded-lg border border-slate-700 hover:bg-white/10 text-slate-300 cursor-pointer"
                          title="Copy details"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>

                        {/* View Drawer */}
                        <button
                          onClick={() => setSelectedProduct(p)}
                          className="p-1.5 rounded-lg border border-slate-700 hover:bg-white/10 text-slate-300 cursor-pointer"
                          title="View Details"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>

                        {/* Edit Product (Admin only) */}
                        {!isReseller && (
                          <button
                            onClick={() => onEditProduct(p)}
                            className="p-1.5 rounded-lg bg-indigo-950/60 border border-indigo-800/80 text-indigo-300 hover:bg-indigo-900/80 cursor-pointer"
                            title="Edit Product"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
