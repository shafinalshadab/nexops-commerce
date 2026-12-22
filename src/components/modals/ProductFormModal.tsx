import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext.js';
import { Product } from '../../types.js';
import { api } from '../../lib/api.js';
import { X, Lock, ShieldCheck, Sparkles, UploadCloud, Image as ImageIcon, AlertCircle } from 'lucide-react';

export const ProductFormModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  productToEdit?: Product | null;
}> = ({ isOpen, onClose, productToEdit }) => {
  const { currentUser, reloadProducts, showToast } = useApp();

  const [activeTab, setActiveTab] = useState<'basic' | 'pricing' | 'inventory' | 'images'>('basic');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isMigratingImage, setIsMigratingImage] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    sku: '',
    categoryId: 'cat-1',
    brandId: 'br-1',
    shortDescription: '',
    description: '',
    sellingPrice: 0,
    resellerPrice: 0,
    wholesalePrice: 0,
    discountPrice: 0,
    costPrice: 0,
    supplier: '',
    internalNotes: '',
    stockQuantity: 20,
    minStockThreshold: 10,
    primaryImage: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80',
    externalImageUrl: ''
  });

  useEffect(() => {
    if (productToEdit) {
      setFormData({
        title: productToEdit.title,
        sku: productToEdit.sku,
        categoryId: productToEdit.categoryId,
        brandId: productToEdit.brandId || 'br-1',
        shortDescription: productToEdit.shortDescription || '',
        description: productToEdit.description || '',
        sellingPrice: productToEdit.sellingPrice,
        resellerPrice: productToEdit.resellerPrice,
        wholesalePrice: productToEdit.wholesalePrice || Math.round(productToEdit.sellingPrice * 0.8),
        discountPrice: productToEdit.discountPrice || 0,
        costPrice: productToEdit.costPrice || 0,
        supplier: productToEdit.supplier || '',
        internalNotes: productToEdit.internalNotes || '',
        stockQuantity: productToEdit.stockQuantity,
        minStockThreshold: productToEdit.minStockThreshold,
        primaryImage: productToEdit.primaryImage || '',
        externalImageUrl: ''
      });
    } else {
      setFormData({
        title: '',
        sku: `SKU-${Math.floor(10000 + Math.random() * 90000)}`,
        categoryId: 'cat-1',
        brandId: 'br-1',
        shortDescription: '',
        description: '',
        sellingPrice: 1200,
        resellerPrice: 950,
        wholesalePrice: 850,
        discountPrice: 0,
        costPrice: 650,
        supplier: 'Direct Tech Importer',
        internalNotes: 'Batch A quality verified.',
        stockQuantity: 25,
        minStockThreshold: 8,
        primaryImage: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80',
        externalImageUrl: ''
      });
    }
  }, [productToEdit, isOpen]);

  if (!isOpen) return null;

  const isSuperAdminOrAdmin =
    currentUser?.role === 'SUPER_ADMIN' ||
    currentUser?.role === 'ADMIN' ||
    currentUser?.role === 'FINANCE_MANAGER';

  // Handle external image migration with SSRF shield
  const handleMigrateExternalImage = async () => {
    if (!formData.externalImageUrl) {
      showToast('Please enter an external image URL to migrate', 'warning');
      return;
    }

    try {
      setIsMigratingImage(true);
      const res = await api.migrateImageUrl(formData.externalImageUrl, formData.sku, formData.title || 'Product');
      setFormData(prev => ({ ...prev, primaryImage: res.storageUrl, externalImageUrl: '' }));
      showToast('Image migrated to private company CDN with SSRF protection!', 'success');
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsMigratingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.sku) {
      showToast('Title and SKU are required', 'error');
      return;
    }

    try {
      setIsSubmitting(true);
      if (productToEdit) {
        await api.updateProduct(productToEdit.id, formData);
        showToast(`Product ${formData.sku} updated successfully`, 'success');
      } else {
        await api.createProduct(formData);
        showToast(`Product ${formData.sku} created successfully`, 'success');
      }
      await reloadProducts();
      onClose();
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const profit = formData.sellingPrice - formData.costPrice;
  const margin = formData.sellingPrice > 0 ? ((profit / formData.sellingPrice) * 100).toFixed(1) : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="fixed inset-0" onClick={onClose} />

      <div className="relative w-full max-w-3xl bg-[#121212] border border-slate-800 rounded-2xl shadow-2xl overflow-hidden z-10 flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-white">
              {productToEdit ? 'Edit Product' : 'Create New Product'}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Enter SKU specifications, pricing matrix, inventory limits, and digital media assets.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-800 px-6 bg-white/[0.02]">
          {[
            { id: 'basic', label: 'Basic Info' },
            { id: 'pricing', label: 'Pricing Matrix' },
            { id: 'inventory', label: 'Stock & Thresholds' },
            { id: 'images', label: 'Media & CDN Assets' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-3 text-xs font-semibold border-b-2 -mb-px transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'border-indigo-500 text-indigo-400'
                  : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          {activeTab === 'basic' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Product Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g. Anker Soundcore Space One ANC Wireless"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-700 bg-white/5 text-white placeholder-slate-500 focus:ring-2 focus:ring-indigo-600 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    SKU Code *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.sku}
                    onChange={e => setFormData({ ...formData, sku: e.target.value.toUpperCase() })}
                    placeholder="SKU-ANK-001"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-700 bg-white/5 text-white font-mono placeholder-slate-500 focus:ring-2 focus:ring-indigo-600 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Category
                  </label>
                  <select
                    value={formData.categoryId}
                    onChange={e => setFormData({ ...formData, categoryId: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-700 bg-[#1e1e1e] text-white focus:ring-2 focus:ring-indigo-600 outline-none"
                  >
                    <option value="cat-1">Smart Electronics & Audio</option>
                    <option value="cat-2">Fashion & Leather Goods</option>
                    <option value="cat-3">Home & Kitchen Appliances</option>
                    <option value="cat-4">Personal Care & Beauty</option>
                    <option value="cat-5">Mobile Accessories & Gadgets</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Brand
                  </label>
                  <select
                    value={formData.brandId}
                    onChange={e => setFormData({ ...formData, brandId: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-700 bg-[#1e1e1e] text-white focus:ring-2 focus:ring-indigo-600 outline-none"
                  >
                    <option value="br-1">Anker Soundcore</option>
                    <option value="br-2">Apex Craft Leather</option>
                    <option value="br-3">Xiaomi Ecosystem</option>
                    <option value="br-4">Baseus Tech</option>
                    <option value="br-5">Remax Bangladesh</option>
                    <option value="br-6">Philips Home</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Short Description
                </label>
                <input
                  type="text"
                  value={formData.shortDescription}
                  onChange={e => setFormData({ ...formData, shortDescription: e.target.value })}
                  placeholder="Key features for quick reseller preview"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-700 bg-white/5 text-white placeholder-slate-500 focus:ring-2 focus:ring-indigo-600 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Full Description
                </label>
                <textarea
                  rows={4}
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Comprehensive technical specifications and warranty info..."
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-700 bg-white/5 text-white placeholder-slate-500 focus:ring-2 focus:ring-indigo-600 outline-none"
                />
              </div>
            </div>
          )}

          {activeTab === 'pricing' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Selling Price (BDT ৳) *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formData.sellingPrice}
                    onChange={e => setFormData({ ...formData, sellingPrice: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-sm font-semibold rounded-lg border border-slate-700 bg-white/5 text-white focus:ring-2 focus:ring-indigo-600 outline-none"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">Customer retail checkout price.</p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Reseller Base Price (BDT ৳) *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formData.resellerPrice}
                    onChange={e => setFormData({ ...formData, resellerPrice: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-sm font-semibold rounded-lg border border-slate-700 bg-white/5 text-white focus:ring-2 focus:ring-indigo-600 outline-none"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">Price visible to verified resellers.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Wholesale Price (BDT ৳)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formData.wholesalePrice}
                    onChange={e => setFormData({ ...formData, wholesalePrice: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-700 bg-white/5 text-white focus:ring-2 focus:ring-indigo-600 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Promotional Discount Price (BDT ৳)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formData.discountPrice}
                    onChange={e => setFormData({ ...formData, discountPrice: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-700 bg-white/5 text-white focus:ring-2 focus:ring-indigo-600 outline-none"
                  />
                </div>
              </div>

              {/* Sensitive Financial Box (Admin Locked) */}
              <div className="p-4 rounded-xl border border-amber-900/40 bg-amber-950/20 space-y-4">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
                  <Lock className="w-4 h-4 text-amber-400" />
                  <span>Admin-Only Financial Layer (Protected by Server Authorization)</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Purchase / Cost Price (BDT ৳)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.costPrice}
                      onChange={e => setFormData({ ...formData, costPrice: Number(e.target.value) })}
                      className="w-full px-3 py-2 text-sm font-semibold rounded-lg border border-slate-700 bg-white/5 text-white focus:ring-2 focus:ring-indigo-600 outline-none"
                    />
                    <p className="text-[11px] text-slate-500 mt-1">Never sent to reseller accounts.</p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Supplier / Importer Channel
                    </label>
                    <input
                      type="text"
                      value={formData.supplier}
                      onChange={e => setFormData({ ...formData, supplier: e.target.value })}
                      placeholder="e.g. Shenzhen Tech Hub direct"
                      className="w-full px-3 py-2 text-sm rounded-lg border border-slate-700 bg-white/5 text-white placeholder-slate-500 focus:ring-2 focus:ring-indigo-600 outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-2 border-t border-amber-900/50">
                  <div className="text-xs">
                    <span className="text-slate-400">Calculated Profit:</span>{' '}
                    <span className="font-bold text-emerald-400">৳{profit.toLocaleString()}</span>
                  </div>
                  <div className="text-xs">
                    <span className="text-slate-400">Gross Margin:</span>{' '}
                    <span className="font-bold text-indigo-400">{margin}%</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'inventory' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Initial Stock Quantity *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formData.stockQuantity}
                    onChange={e => setFormData({ ...formData, stockQuantity: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-sm font-semibold rounded-lg border border-slate-700 bg-white/5 text-white focus:ring-2 focus:ring-indigo-600 outline-none"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">Automatic StockMovement will be logged.</p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Minimum Stock Alert Threshold *
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={formData.minStockThreshold}
                    onChange={e => setFormData({ ...formData, minStockThreshold: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-sm font-semibold rounded-lg border border-slate-700 bg-white/5 text-white focus:ring-2 focus:ring-indigo-600 outline-none"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">Triggers in-app warning when stock drops below this.</p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Internal Operations Notes (Admin only)
                </label>
                <textarea
                  rows={3}
                  value={formData.internalNotes}
                  onChange={e => setFormData({ ...formData, internalNotes: e.target.value })}
                  placeholder="e.g. Warranty handling procedure, storage bin location A-14..."
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-700 bg-white/5 text-white placeholder-slate-500 focus:ring-2 focus:ring-indigo-600 outline-none"
                />
              </div>
            </div>
          )}

          {activeTab === 'images' && (
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Primary Image URL (Company CDN)
                </label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={formData.primaryImage}
                    onChange={e => setFormData({ ...formData, primaryImage: e.target.value })}
                    placeholder="https://cdn.nexops.example.com/..."
                    className="flex-1 px-3 py-2 text-sm rounded-lg border border-slate-700 bg-white/5 text-white placeholder-slate-500 focus:ring-2 focus:ring-indigo-600 outline-none"
                  />
                </div>
              </div>

              {/* External Image Migration Pipeline with SSRF Shield */}
              <div className="p-4 rounded-xl border border-indigo-900/60 bg-indigo-950/20 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-indigo-300">
                  <Sparkles className="w-4 h-4 text-indigo-400" />
                  <span>Migrate External Supplier Image (SSRF-Protected Pipeline)</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Enter a supplier or third-party image URL. The system validates MIME types, checks against SSRF / internal IP exploits, optimizes to WebP, and stores it permanently on company CDN storage.
                </p>

                <div className="flex gap-2">
                  <input
                    type="url"
                    value={formData.externalImageUrl}
                    onChange={e => setFormData({ ...formData, externalImageUrl: e.target.value })}
                    placeholder="https://supplier-site.com/product-image.jpg"
                    className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-700 bg-white/5 text-white placeholder-slate-500 outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                  <button
                    type="button"
                    onClick={handleMigrateExternalImage}
                    disabled={isMigratingImage || !formData.externalImageUrl}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-md shadow-indigo-600/20"
                  >
                    <UploadCloud className="w-4 h-4" />
                    <span>{isMigratingImage ? 'Migrating...' : 'Migrate to CDN'}</span>
                  </button>
                </div>
              </div>

              {/* Preview */}
              {formData.primaryImage && (
                <div>
                  <div className="text-xs font-semibold text-slate-300 mb-2">
                    Current Image Preview
                  </div>
                  <div className="w-40 h-40 rounded-xl overflow-hidden border border-slate-800 bg-white/5">
                    <img
                      src={formData.primaryImage}
                      alt="Preview"
                      className="w-full h-full object-cover"
                      onError={e => {
                        (e.target as HTMLImageElement).src =
                          'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400';
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </form>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 border-t border-slate-800 bg-white/[0.02] flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-lg text-xs font-semibold transition-all shadow-md shadow-indigo-600/20 cursor-pointer"
          >
            {isSubmitting ? 'Saving...' : productToEdit ? 'Update Product' : 'Create Product'}
          </button>
        </div>
      </div>
    </div>
  );
};
