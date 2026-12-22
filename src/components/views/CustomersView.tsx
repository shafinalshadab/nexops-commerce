import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.js';
import { Users, Search, Phone, MapPin, ShoppingBag, DollarSign } from 'lucide-react';

export const CustomersView: React.FC = () => {
  const { customers, currentUser } = useApp();
  const [searchQuery, setSearchQuery] = useState('');

  const isReseller = currentUser?.role === 'RESELLER';

  const filteredCustomers = (customers || []).filter(
    c =>
      (c.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.phone || '').includes(searchQuery) ||
      (c.district && c.district.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (c.area && c.area.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-400" />
            <span>{isReseller ? 'My Customer Contacts (CRM)' : 'Customer Directory & Order History'}</span>
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            {isReseller
              ? 'Repeat customer contact information, delivery destinations, and order history.'
              : 'Enterprise CRM records, geographic district clusters, and customer lifetime value (LTV).'}
          </p>
        </div>
      </div>

      {/* Search Input */}
      <div className="p-3 rounded-xl border border-slate-800 bg-[#121212] flex items-center gap-3 shadow-xs">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by customer name, phone number (+880...), district or area..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-800 bg-white/5 text-slate-200 placeholder-slate-500 outline-none focus:ring-2 focus:ring-indigo-600"
          />
        </div>
      </div>

      {/* Customers Table */}
      <div className="rounded-2xl border border-slate-800 bg-[#121212] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-white/5 border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3 px-4">Customer Name</th>
                <th className="py-3 px-4">Phone (Bangladesh)</th>
                <th className="py-3 px-4">Delivery Region</th>
                <th className="py-3 px-4 text-center">Orders Count</th>
                <th className="py-3 px-4 text-right">Lifetime Spent</th>
                <th className="py-3 px-4">Last Active</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800/80">
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">
                    No customers found matching your search.
                  </td>
                </tr>
              ) : (
                filteredCustomers.map(c => (
                  <tr key={c.id} className="hover:bg-white/5 transition-colors">
                    <td className="py-3 px-4 font-bold text-white">
                      {c.name}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-400">
                      {c.phone}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-200">
                        {c.district}
                      </div>
                      <div className="text-[10px] text-slate-500">{c.area || 'Metro Area'}</div>
                    </td>
                    <td className="py-3 px-4 text-center font-mono font-semibold text-white">
                      {c.totalOrders}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-indigo-400">
                      ৳{c.totalSpent.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-slate-400 text-[11px]">
                      {new Date(c.lastOrderDate).toLocaleDateString()}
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
