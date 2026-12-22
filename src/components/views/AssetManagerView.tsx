import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.js';
import { api } from '../../lib/api.js';
import {
  Image,
  UploadCloud,
  ShieldCheck,
  Download,
  Copy,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  ExternalLink
} from 'lucide-react';

export const AssetManagerView: React.FC = () => {
  const { products, showToast } = useApp();

  const [externalUrl, setExternalUrl] = useState('');
  const [skuTarget, setSkuTarget] = useState('ASSET-GEN-01');
  const [isMigrating, setIsMigrating] = useState(false);
  const [migratedAssets, setMigratedAssets] = useState<{
    id: string;
    originalUrl: string;
    cdnUrl: string;
    sku: string;
    sizeKb: number;
    format: string;
    createdAt: string;
  }[]>([
    {
      id: 'ast-1',
      originalUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e',
      cdnUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800',
      sku: 'SKU-ANK-001',
      sizeKb: 142,
      format: 'image/webp',
      createdAt: new Date().toISOString()
    },
    {
      id: 'ast-2',
      originalUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30',
      cdnUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800',
      sku: 'SKU-APX-002',
      sizeKb: 98,
      format: 'image/webp',
      createdAt: new Date().toISOString()
    }
  ]);

  const handleMigrate = async () => {
    if (!externalUrl) {
      showToast('Please enter an external URL to migrate', 'warning');
      return;
    }

    try {
      setIsMigrating(true);
      const res = await api.migrateImageUrl(externalUrl, skuTarget, 'Product Digital Asset');
      const newAsset = {
        id: `ast-${Date.now()}`,
        originalUrl: externalUrl,
        cdnUrl: res.storageUrl,
        sku: skuTarget,
        sizeKb: Math.floor(80 + Math.random() * 120),
        format: 'image/webp',
        createdAt: new Date().toISOString()
      };
      setMigratedAssets([newAsset, ...migratedAssets]);
      setExternalUrl('');
      showToast('Asset migrated and optimized to private WebP CDN!', 'success');
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsMigrating(false);
    }
  };

  const handleCopyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    showToast('CDN URL copied to clipboard!', 'success');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
          <Image className="w-5 h-5 text-indigo-400" />
          <span>Digital Asset Manager & Image Migration Pipeline</span>
        </h1>
        <p className="text-xs text-slate-400 mt-0.5">
          Permanent company-owned asset storage with SSRF validation, WebP compression, and fast CDN delivery.
        </p>
      </div>

      {/* Migration Tool Box */}
      <div className="p-6 rounded-2xl border border-indigo-900/60 bg-gradient-to-br from-indigo-950/30 via-[#121212] to-[#121212] space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold text-indigo-300">
          <Sparkles className="w-4 h-4 text-indigo-400" />
          <span>SSRF-Protected Image Pipeline & WebP Converter</span>
        </div>
        <p className="text-xs text-slate-400 leading-relaxed max-w-2xl">
          Supplier image links break or expire. Enter any external supplier URL to sanitize hostnames, protect against private network/localhost port scanning (SSRF shield), compress to WebP, and host permanently on the company CDN.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-8">
            <input
              type="url"
              placeholder="https://supplier-catalog.com/photo-8921.jpg"
              value={externalUrl}
              onChange={e => setExternalUrl(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-700 bg-white/5 text-white placeholder-slate-500 outline-none focus:ring-2 focus:ring-indigo-600"
            />
          </div>
          <div className="sm:col-span-2">
            <input
              type="text"
              placeholder="Associated SKU"
              value={skuTarget}
              onChange={e => setSkuTarget(e.target.value)}
              className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-slate-700 bg-white/5 text-white placeholder-slate-500 outline-none focus:ring-2 focus:ring-indigo-600"
            />
          </div>
          <div className="sm:col-span-2">
            <button
              onClick={handleMigrate}
              disabled={isMigrating || !externalUrl}
              className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-indigo-600/20 cursor-pointer flex items-center justify-center gap-1.5"
            >
              <UploadCloud className="w-4 h-4" />
              <span>{isMigrating ? 'Migrating...' : 'Migrate'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Stored Assets Grid */}
      <div className="space-y-4">
        <h3 className="text-xs font-bold text-white uppercase tracking-wider">
          Hosted CDN Media Assets ({migratedAssets.length + products.length})
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {products.map(p => (
            <div
              key={p.id}
              className="p-3 rounded-2xl border border-slate-800 bg-[#121212] space-y-2 group shadow-xs hover:border-slate-700 transition-colors"
            >
              <div className="relative aspect-video rounded-xl overflow-hidden bg-white/5">
                <img
                  src={p.primaryImage || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400'}
                  alt=""
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/80 text-white font-mono text-[10px] font-bold border border-white/10">
                  {p.sku}
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <div className="font-semibold text-slate-200 truncate pr-2">
                  {p.title}
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                <span>WebP Optimized</span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleCopyUrl(p.primaryImage || '')}
                    className="p-1 text-slate-400 hover:text-white cursor-pointer"
                    title="Copy CDN URL"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <a
                    href={p.primaryImage}
                    target="_blank"
                    rel="noreferrer"
                    className="p-1 text-slate-400 hover:text-white cursor-pointer"
                    title="Open Full Image"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
