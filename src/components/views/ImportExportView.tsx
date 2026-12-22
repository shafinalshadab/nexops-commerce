import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.js';
import { api } from '../../lib/api.js';
import {
  FileSpreadsheet,
  UploadCloud,
  Download,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Play,
  FileCheck,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Database
} from 'lucide-react';

const SAMPLE_CSV = `SKU,Title,Category,SellingPrice,ResellerPrice,CostPrice,StockQuantity,MinStockThreshold,ImageUrl
SKU-IMP-901,Sony WH-1000XM5 Noise Canceling,Electronics,34500,31000,26500,12,3,https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800
SKU-IMP-902,Keychron K2 Pro Mechanical Keyboard,Electronics,11500,9800,8200,20,5,https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800
SKU-IMP-903,Genuine Leather Messenger Bag,Fashion,4500,3600,2700,30,8,https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800
SKU-IMP-904,Xiaomi Smart Air Purifier 4,Home,18500,16200,13900,15,4,https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=800
SKU-IMP-905,Logitech MX Master 3S Wireless Mouse,Electronics,9900,8500,7100,25,6,https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=800`;

export const ImportExportView: React.FC = () => {
  const { products, orders, reloadProducts, showToast } = useApp();

  const [activeTab, setActiveTab] = useState<'import' | 'export'>('import');
  const [csvContent, setCsvContent] = useState('');
  const [autoMigrateImages, setAutoMigrateImages] = useState(true);
  const [updateExisting, setUpdateExisting] = useState(true);

  const [isImporting, setIsImporting] = useState(false);
  const [importSummary, setImportSummary] = useState<{
    success: boolean;
    insertedCount: number;
    updatedCount: number;
    failedCount: number;
    errors: { row: number; error: string }[];
  } | null>(null);

  const handleLoadSample = () => {
    setCsvContent(SAMPLE_CSV);
    setImportSummary(null);
    showToast('Loaded standard 5-row product catalog CSV template', 'info');
  };

  const handleExecuteImport = async () => {
    if (!csvContent.trim()) {
      showToast('Please provide CSV data or click "Load Sample CSV"', 'warning');
      return;
    }

    try {
      setIsImporting(true);
      setImportSummary(null);
      const res = await api.importProductsCsv(csvContent, autoMigrateImages, updateExisting);
      setImportSummary(res.summary);
      await reloadProducts();
      showToast(
        `Import completed: ${res.summary.insertedCount} inserted, ${res.summary.updatedCount} updated, ${res.summary.failedCount} failed`,
        res.summary.failedCount > 0 ? 'warning' : 'success'
      );
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsImporting(false);
    }
  };

  // Export handlers
  const handleExportProducts = () => {
    const headers = ['SKU', 'Title', 'Category', 'SellingPrice', 'ResellerPrice', 'CostPrice', 'StockQuantity', 'Status', 'Image'];
    const rows = products.map(p => [
      `"${p.sku}"`,
      `"${p.title.replace(/"/g, '""')}"`,
      `"${p.categoryName || ''}"`,
      p.sellingPrice,
      p.resellerPrice,
      p.costPrice || 0,
      p.stockQuantity,
      p.stockStatus,
      `"${p.primaryImage || ''}"`
    ]);

    const csvStr = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvStr], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `nexops-products-export-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Exported product catalog CSV', 'success');
  };

  const handleExportOrders = () => {
    const headers = ['OrderNumber', 'CustomerName', 'Phone', 'District', 'TotalAmount', 'PaymentMethod', 'OrderStatus', 'Date'];
    const rows = orders.map(o => [
      `"${o.orderNumber}"`,
      `"${o.customerName.replace(/"/g, '""')}"`,
      `"${o.customerPhone}"`,
      `"${o.customerDistrict}"`,
      o.totalAmount,
      o.paymentMethod,
      o.orderStatus,
      `"${new Date(o.createdAt).toLocaleDateString()}"`
    ]);

    const csvStr = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvStr], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `nexops-orders-export-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Exported orders CSV', 'success');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-emerald-400" />
            <span>CSV Catalog Import & Data Export System</span>
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Enterprise bulk catalog synchronization, schema verification, and automated image migration pipeline.
          </p>
        </div>

        <div className="flex rounded-lg border border-slate-800 bg-[#121212] p-0.5 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('import')}
            className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
              activeTab === 'import'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Import Products
          </button>
          <button
            onClick={() => setActiveTab('export')}
            className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
              activeTab === 'export'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Export Datasets
          </button>
        </div>
      </div>

      {activeTab === 'import' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Input & Options */}
          <div className="lg:col-span-7 space-y-4">
            <div className="p-5 rounded-2xl border border-slate-800 bg-[#121212] space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                  <UploadCloud className="w-4 h-4 text-indigo-400" />
                  <span>Paste CSV Data / Load Template</span>
                </h2>
                <button
                  onClick={handleLoadSample}
                  className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 hover:underline cursor-pointer flex items-center gap-1"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Load Sample CSV (5 items)</span>
                </button>
              </div>

              <textarea
                rows={10}
                value={csvContent}
                onChange={e => setCsvContent(e.target.value)}
                placeholder="SKU,Title,Category,SellingPrice,ResellerPrice,CostPrice,StockQuantity,MinStockThreshold,ImageUrl..."
                className="w-full p-3 text-xs font-mono rounded-xl border border-slate-800 bg-white/5 text-slate-200 placeholder-slate-500 outline-none focus:ring-2 focus:ring-indigo-600"
              />

              {/* Import Configuration Flags */}
              <div className="space-y-2.5 pt-2 border-t border-slate-800">
                <label className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoMigrateImages}
                    onChange={e => setAutoMigrateImages(e.target.checked)}
                    className="rounded border-slate-700 bg-white/5 text-indigo-600"
                  />
                  <span>
                    <strong className="text-white">Auto-Migrate External Images:</strong> Securely fetch supplier images and upload to company CDN with SSRF protection.
                  </span>
                </label>

                <label className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={updateExisting}
                    onChange={e => setUpdateExisting(e.target.checked)}
                    className="rounded border-slate-700 bg-white/5 text-indigo-600"
                  />
                  <span>
                    <strong className="text-white">Upsert Existing SKUs:</strong> Overwrite prices and stock for duplicate SKU matches instead of rejecting.
                  </span>
                </label>
              </div>

              <button
                onClick={handleExecuteImport}
                disabled={isImporting || !csvContent.trim()}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-indigo-600/20 flex items-center justify-center gap-2 cursor-pointer"
              >
                {isImporting ? (
                  <span>Processing & Migrating Assets...</span>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    <span>Run Bulk Import Pipeline</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right: Validation & Results Log */}
          <div className="lg:col-span-5 space-y-4">
            <div className="p-5 rounded-2xl border border-slate-800 bg-[#121212] space-y-4">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                <FileCheck className="w-4 h-4 text-emerald-400" />
                <span>Import Summary & Audit Verification</span>
              </h3>

              {!importSummary ? (
                <div className="p-8 text-center text-xs text-slate-400 space-y-2 border border-dashed border-slate-800 rounded-xl">
                  <Database className="w-8 h-8 mx-auto text-slate-600 opacity-50" />
                  <p>Awaiting CSV input. Click &quot;Load Sample CSV&quot; and &quot;Run Bulk Import Pipeline&quot; to test.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-2">
                    <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-900/60 text-center">
                      <div className="text-lg font-black text-emerald-400 font-mono">
                        {importSummary.insertedCount}
                      </div>
                      <div className="text-[10px] text-emerald-300 font-semibold">
                        New Inserted
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-blue-950/30 border border-blue-900/60 text-center">
                      <div className="text-lg font-black text-blue-400 font-mono">
                        {importSummary.updatedCount}
                      </div>
                      <div className="text-[10px] text-blue-300 font-semibold">
                        Updated SKUs
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-rose-950/30 border border-rose-900/60 text-center">
                      <div className="text-lg font-black text-rose-400 font-mono">
                        {importSummary.failedCount}
                      </div>
                      <div className="text-[10px] text-rose-300 font-semibold">
                        Failed Rows
                      </div>
                    </div>
                  </div>

                  {importSummary.errors.length > 0 && (
                    <div className="p-3 rounded-xl bg-rose-950/30 border border-rose-900/60 space-y-1.5 max-h-40 overflow-y-auto">
                      <div className="text-[11px] font-bold text-rose-300 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>Validation Rejections:</span>
                      </div>
                      {importSummary.errors.map((err, i) => (
                        <div key={i} className="text-[10px] text-rose-400 font-mono">
                          Row {err.row}: {err.error}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Export Tab */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl">
          <div className="p-5 rounded-2xl border border-slate-800 bg-[#121212] space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Download className="w-4 h-4 text-indigo-400" />
              <span>Export Product Catalog ({products.length} items)</span>
            </h3>
            <p className="text-xs text-slate-400">
              Download the complete SKU registry, pricing matrix (selling, reseller, cost), stock levels, and CDN image URLs.
            </p>
            <button
              onClick={handleExportProducts}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg cursor-pointer transition-all shadow-md shadow-indigo-600/20"
            >
              Export Products CSV
            </button>
          </div>

          <div className="p-5 rounded-2xl border border-slate-800 bg-[#121212] space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Download className="w-4 h-4 text-emerald-400" />
              <span>Export Orders & Dispatch ({orders.length} orders)</span>
            </h3>
            <p className="text-xs text-slate-400">
              Download order records, customer contact information, courier details, and fulfillment statuses.
            </p>
            <button
              onClick={handleExportOrders}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg cursor-pointer transition-all shadow-md shadow-emerald-950/40"
            >
              Export Orders CSV
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
