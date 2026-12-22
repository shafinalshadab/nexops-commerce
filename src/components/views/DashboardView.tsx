import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext.js';
import { api } from '../../lib/api.js';
import {
  TrendingUp,
  DollarSign,
  ShoppingCart,
  Package,
  AlertTriangle,
  Users2,
  Boxes,
  ArrowUpRight,
  Plus,
  FileSpreadsheet,
  Download,
  Eye,
  CheckCircle2,
  Clock,
  Sparkles,
  Store
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';

export const DashboardView: React.FC<{
  onOpenProductModal: () => void;
  onOpenOrderModal: () => void;
}> = ({ onOpenProductModal, onOpenOrderModal }) => {
  const { currentUser, setActiveTab, setSelectedProduct, setSelectedOrder, showToast } = useApp();
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [dateRange, setDateRange] = useState('30d');

  useEffect(() => {
    loadAnalytics();
  }, [currentUser, dateRange]);

  const loadAnalytics = async () => {
    try {
      setIsLoading(true);
      const res = await api.getAnalytics(dateRange);
      setAnalyticsData(res.data);
    } catch (err: any) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const isReseller = currentUser?.role === 'RESELLER';

  if (isLoading || !analyticsData) {
    return (
      <div className="p-8 text-center text-sm text-zinc-500 animate-pulse">
        Loading analytics dashboard...
      </div>
    );
  }

  // ===============================================
  // RESELLER DASHBOARD
  // ===============================================
  if (isReseller) {
    const { metrics, salesHistory } = analyticsData;
    return (
      <div className="space-y-6">
        {/* Welcome Banner */}
        <div className="p-6 rounded-2xl bg-gradient-to-r from-emerald-950/80 via-[#121212] to-[#121212] border border-emerald-800/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold uppercase tracking-wider">
              <Store className="w-4 h-4" />
              <span>Reseller Partner Hub</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-white mt-1">
              Welcome back, {currentUser.name}
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Track customer orders, earn commissions, and access high-res marketing assets.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveTab('products')}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold border border-slate-700 transition-all cursor-pointer"
            >
              Browse Catalog
            </button>
            <button
              onClick={onOpenOrderModal}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold transition-all shadow-md shadow-emerald-950/60 flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Place Customer Order</span>
            </button>
          </div>
        </div>

        {/* Reseller KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl border border-slate-800 bg-[#121212]">
            <div className="text-xs text-slate-400 font-medium">My Total Sales</div>
            <div className="text-xl sm:text-2xl font-black text-white font-mono mt-1">
              ৳{metrics.totalSales.toLocaleString()}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">{metrics.totalOrders} customer orders placed</div>
          </div>

          <div className="p-4 rounded-xl border border-emerald-800/60 bg-emerald-950/30">
            <div className="text-xs text-emerald-400 font-medium">
              Net Commission Earnings
            </div>
            <div className="text-xl sm:text-2xl font-black text-emerald-300 font-mono mt-1">
              ৳{metrics.totalEarnings.toLocaleString()}
            </div>
            <div className="text-[11px] text-emerald-400/80 mt-1">
              Available for bank / bKash payout
            </div>
          </div>

          <div className="p-4 rounded-xl border border-slate-800 bg-[#121212]">
            <div className="text-xs text-slate-400 font-medium">Pending Delivery</div>
            <div className="text-xl sm:text-2xl font-black text-amber-400 font-mono mt-1">
              {metrics.pendingOrders}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">Orders in processing / transit</div>
          </div>

          <div className="p-4 rounded-xl border border-slate-800 bg-[#121212]">
            <div className="text-xs text-slate-400 font-medium">Available Catalog</div>
            <div className="text-xl sm:text-2xl font-black text-indigo-400 font-mono mt-1">
              {metrics.availableProducts} Items
            </div>
            <div className="text-[11px] text-slate-500 mt-1">In stock with instant delivery</div>
          </div>
        </div>

        {/* Reseller Sales & Earnings Chart */}
        <div className="p-5 rounded-2xl border border-slate-800 bg-[#121212] space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-white">
                Sales & Commission Earnings History
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">Your sales performance and earned margins over time.</p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesHistory} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="date" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} tickFormatter={v => `৳${v}`} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f0f0f', borderColor: '#334155', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                  formatter={(value: any) => [`৳${Number(value).toLocaleString()}`, '']}
                />
                <Area type="monotone" dataKey="sales" name="Sales" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorSales)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    );
  }

  // ===============================================
  // ADMIN FULL ENTERPRISE DASHBOARD
  // ===============================================
  const { metrics, chartData, topProducts, resellerLeaderboard } = analyticsData;

  return (
    <div className="space-y-6">
      {/* Header & Quick Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">
            Executive Operations Dashboard
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time revenue, net profit margin, inventory health, and reseller performance.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Date Filter */}
          <div className="flex items-center rounded-lg border border-slate-800 bg-[#121212] p-0.5 text-xs">
            {['today', '7d', '30d', 'this_month'].map(r => (
              <button
                key={r}
                onClick={() => setDateRange(r)}
                className={`px-2.5 py-1 rounded-md transition-all capitalize cursor-pointer ${
                  dateRange === r
                    ? 'bg-indigo-600 text-white font-semibold shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {r.replace('_', ' ')}
              </button>
            ))}
          </div>

          <button
            onClick={onOpenOrderModal}
            className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-md shadow-indigo-600/20"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Order</span>
          </button>
        </div>
      </div>

      {/* KPI Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* Total Revenue */}
        <div className="p-4 rounded-xl border border-slate-800 bg-[#121212]">
          <div className="text-[11px] text-slate-400 font-medium">Total Revenue</div>
          <div className="text-lg sm:text-xl font-black text-white font-mono mt-1">
            ৳{metrics.totalRevenue.toLocaleString()}
          </div>
          <div className="text-[10px] text-emerald-400 font-medium mt-1 flex items-center gap-0.5">
            <ArrowUpRight className="w-3 h-3" />
            <span>+18.4% vs prev</span>
          </div>
        </div>

        {/* Total Profit */}
        <div className="p-4 rounded-xl border border-emerald-800/60 bg-emerald-950/20">
          <div className="text-[11px] text-emerald-400 font-medium">Net Profit</div>
          <div className="text-lg sm:text-xl font-black text-emerald-300 font-mono mt-1">
            ৳{metrics.totalProfit.toLocaleString()}
          </div>
          <div className="text-[10px] text-emerald-400 mt-1">
            Margin: <span className="font-bold">{metrics.grossMargin}%</span>
          </div>
        </div>

        {/* Total Orders */}
        <div className="p-4 rounded-xl border border-slate-800 bg-[#121212]">
          <div className="text-[11px] text-slate-400 font-medium">Orders Count</div>
          <div className="text-lg sm:text-xl font-black text-white font-mono mt-1">
            {metrics.totalOrders}
          </div>
          <div className="text-[10px] text-slate-400 mt-1">Avg Order: ৳{metrics.averageOrderValue}</div>
        </div>

        {/* Active Resellers */}
        <div className="p-4 rounded-xl border border-slate-800 bg-[#121212]">
          <div className="text-[11px] text-slate-400 font-medium">Active Resellers</div>
          <div className="text-lg sm:text-xl font-black text-indigo-400 font-mono mt-1">
            {metrics.activeResellers}
          </div>
          <div className="text-[10px] text-indigo-400 mt-1">Network active</div>
        </div>

        {/* Low Stock Alert */}
        <div
          onClick={() => setActiveTab('inventory')}
          className="p-4 rounded-xl border border-amber-800/60 bg-amber-950/20 cursor-pointer hover:border-amber-500/60 transition-colors"
        >
          <div className="text-[11px] text-amber-400 font-medium flex items-center justify-between">
            <span>Low Stock</span>
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="text-lg sm:text-xl font-black text-amber-300 font-mono mt-1">
            {metrics.lowStockCount} Items
          </div>
          <div className="text-[10px] text-amber-400 mt-1 underline">Action needed</div>
        </div>

        {/* Inventory Valuation */}
        <div className="p-4 rounded-xl border border-slate-800 bg-[#121212]">
          <div className="text-[11px] text-slate-400 font-medium">Cost Valuation</div>
          <div className="text-lg sm:text-xl font-black text-white font-mono mt-1">
            ৳{metrics.inventoryValuation.toLocaleString()}
          </div>
          <div className="text-[10px] text-slate-400 mt-1">Retail: ৳{metrics.retailValuation.toLocaleString()}</div>
        </div>
      </div>

      {/* Main Chart: Revenue & Profit Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 p-5 rounded-2xl border border-slate-800 bg-[#121212] space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-white">
                Revenue vs. Net Profit Trends
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">Authoritative server-side verified earnings.</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-semibold">
              <span className="flex items-center gap-1.5 text-indigo-400">
                <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                <span>Revenue (৳)</span>
              </span>
              <span className="flex items-center gap-1.5 text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span>Profit (৳)</span>
              </span>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorProf" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="date" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} tickFormatter={v => `৳${v}`} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f0f0f', borderColor: '#334155', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                  formatter={(value: any) => [`৳${Number(value).toLocaleString()}`, '']}
                />
                <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#colorRev)" />
                <Area type="monotone" dataKey="profit" name="Net Profit" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorProf)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Reseller Performance Leaderboard */}
        <div className="lg:col-span-4 p-5 rounded-2xl border border-slate-800 bg-[#121212] flex flex-col">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div>
              <h2 className="text-sm font-bold text-white">
                Top Reseller Partners
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">Tier ranking & volume</p>
            </div>
            <button
              onClick={() => setActiveTab('resellers')}
              className="text-xs text-indigo-400 font-semibold hover:underline cursor-pointer"
            >
              View All
            </button>
          </div>

          <div className="flex-1 divide-y divide-slate-800/80 mt-2">
            {resellerLeaderboard.map((r: any, idx: number) => (
              <div key={r.id} className="py-3 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-slate-800 flex items-center justify-center font-bold text-[10px] text-slate-300">
                    #{idx + 1}
                  </span>
                  <div>
                    <div className="font-semibold text-slate-200 truncate max-w-[130px]">
                      {r.businessName}
                    </div>
                    <div className="text-[10px] text-slate-400">{r.district} · {r.orders} orders</div>
                  </div>
                </div>

                <div className="text-right">
                  <div className="font-bold text-white font-mono">
                    ৳{r.sales.toLocaleString()}
                  </div>
                  <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-indigo-950/80 text-indigo-300 border border-indigo-800/40">
                    {r.tier}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Products Grid */}
      <div className="p-5 rounded-2xl border border-slate-800 bg-[#121212] space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-white">
              High-Velocity Catalog Products
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">Top performing inventory across retail & reseller channels.</p>
          </div>
          <button
            onClick={() => setActiveTab('products')}
            className="text-xs text-indigo-400 font-semibold hover:underline cursor-pointer"
          >
            Manage Catalog →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {topProducts.map((p: any) => (
            <div
              key={p.id}
              onClick={() => setSelectedProduct(p)}
              className="p-3 rounded-xl border border-slate-800 hover:border-indigo-500/50 bg-[#18181b] transition-all cursor-pointer group"
            >
              <img
                src={p.primaryImage || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400'}
                alt=""
                className="w-full aspect-square rounded-lg object-cover bg-slate-900 mb-2.5"
              />
              <div className="text-xs font-semibold text-slate-200 line-clamp-1 group-hover:text-indigo-400">
                {p.title}
              </div>
              <div className="text-[11px] text-slate-400 font-mono mt-0.5">{p.sku}</div>
              <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-800 text-xs">
                <span className="font-bold text-white">
                  ৳{p.revenue.toLocaleString()}
                </span>
                <span className={p.stock > 5 ? 'text-emerald-400' : 'text-rose-400 font-semibold'}>
                  {p.stock} in stock
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
