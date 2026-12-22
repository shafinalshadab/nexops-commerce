import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext.js';
import { api } from '../../lib/api.js';
import {
  TrendingUp,
  DollarSign,
  PieChart as PieIcon,
  Truck,
  Percent,
  Calendar,
  Layers,
  ArrowUpRight
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  PieChart,
  Pie,
  Cell
} from 'recharts';

export const AnalyticsView: React.FC = () => {
  const { currentUser } = useApp();
  const [dateRange, setDateRange] = useState('30d');
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [dateRange]);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await api.getAnalytics(dateRange);
      setData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !data) {
    return <div className="p-8 text-center text-xs text-zinc-400">Loading comprehensive analytics...</div>;
  }

  const { metrics, chartData, topProducts } = data;

  const courierStats = [
    { name: 'Steadfast Courier', delivered: 142, returnRate: 4.2, avgTime: '24h' },
    { name: 'Pathao Logistics', delivered: 98, returnRate: 6.5, avgTime: '28h' },
    { name: 'RedX Express', delivered: 64, returnRate: 7.8, avgTime: '36h' },
    { name: 'Paperfly', delivered: 31, returnRate: 8.1, avgTime: '48h' }
  ];

  const categoryDistribution = [
    { name: 'Electronics & Audio', value: 58000, color: '#6366f1' },
    { name: 'Fashion & Leather', value: 24000, color: '#10b981' },
    { name: 'Home Appliances', value: 16500, color: '#f59e0b' },
    { name: 'Personal Care', value: 12000, color: '#ec4899' }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-indigo-400" />
            <span>Sales, Profit & Logistics Analytics</span>
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Deep dive into channel margins, COGS, gross profits, and courier fulfillment efficiency.
          </p>
        </div>

        <div className="flex items-center rounded-lg border border-slate-800 bg-[#121212] p-0.5 text-xs font-semibold">
          {['7d', '30d', '90d', 'this_month'].map(r => (
            <button
              key={r}
              onClick={() => setDateRange(r)}
              className={`px-3 py-1.5 rounded-md transition-colors capitalize cursor-pointer ${
                dateRange === r
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {r.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Financial Executive Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl border border-slate-800 bg-[#121212]">
          <div className="text-xs text-slate-400 font-medium">Gross Revenue</div>
          <div className="text-2xl font-black text-white font-mono mt-1">
            ৳{metrics.totalRevenue.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Across all order channels</div>
        </div>

        <div className="p-4 rounded-xl border border-emerald-900/60 bg-emerald-950/20">
          <div className="text-xs text-emerald-400 font-medium">Net Gross Profit</div>
          <div className="text-2xl font-black text-emerald-300 font-mono mt-1">
            ৳{metrics.totalProfit.toLocaleString()}
          </div>
          <div className="text-[11px] text-emerald-400/80 mt-1">
            Gross Margin: <span className="font-bold">{metrics.grossMargin}%</span>
          </div>
        </div>

        <div className="p-4 rounded-xl border border-slate-800 bg-[#121212]">
          <div className="text-xs text-slate-400 font-medium">Average Order Value (AOV)</div>
          <div className="text-2xl font-black text-indigo-400 font-mono mt-1">
            ৳{metrics.averageOrderValue}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Per unique customer purchase</div>
        </div>

        <div className="p-4 rounded-xl border border-slate-800 bg-[#121212]">
          <div className="text-xs text-slate-400 font-medium">Inventory Asset Value</div>
          <div className="text-2xl font-black text-white font-mono mt-1">
            ৳{metrics.inventoryValuation.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">In warehouse stock</div>
        </div>
      </div>

      {/* Main Chart */}
      <div className="p-5 rounded-2xl border border-slate-800 bg-[#121212] space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-white">
              Revenue & Profit Growth Trend
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">Authoritative server-side verified metrics.</p>
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="anRev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="anProf" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
              <XAxis dataKey="date" stroke="#71717a" fontSize={11} tickLine={false} />
              <YAxis stroke="#71717a" fontSize={11} tickLine={false} tickFormatter={v => `৳${v}`} />
              <Tooltip
                contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                formatter={(value: any) => [`৳${Number(value).toLocaleString()}`, '']}
              />
              <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#anRev)" />
              <Area type="monotone" dataKey="profit" name="Net Profit" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#anProf)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Courier & Category Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Courier Performance */}
        <div className="lg:col-span-6 p-5 rounded-2xl border border-slate-800 bg-[#121212] space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Truck className="w-4 h-4 text-indigo-400" />
              <span>Courier Delivery Performance (Bangladesh)</span>
            </h2>
          </div>

          <div className="space-y-3">
            {courierStats.map((c, i) => (
              <div
                key={i}
                className="p-3 rounded-xl border border-slate-800 bg-white/5 flex items-center justify-between text-xs"
              >
                <div>
                  <div className="font-bold text-slate-200">{c.name}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">Avg Delivery Time: {c.avgTime}</div>
                </div>

                <div className="text-right">
                  <div className="font-bold text-emerald-400 font-mono">
                    {c.delivered} Delivered
                  </div>
                  <div className="text-[10px] text-slate-400">Return Rate: {c.returnRate}%</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Category Share */}
        <div className="lg:col-span-6 p-5 rounded-2xl border border-slate-800 bg-[#121212] space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-400" />
              <span>Revenue by Product Category</span>
            </h2>
          </div>

          <div className="space-y-3">
            {categoryDistribution.map((cat, i) => (
              <div key={i} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold text-slate-300">
                  <span>{cat.name}</span>
                  <span className="font-mono text-white">৳{cat.value.toLocaleString()}</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${(cat.value / 110500) * 100}%`,
                      backgroundColor: cat.color
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
