import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.js';
import { Order, OrderStatus } from '../../types.js';
import {
  ShoppingCart,
  Search,
  Filter,
  Plus,
  Eye,
  Truck,
  Printer,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  DollarSign
} from 'lucide-react';

export const OrdersView: React.FC<{
  onOpenOrderModal: () => void;
}> = ({ onOpenOrderModal }) => {
  const { orders, currentUser, setSelectedOrder, showToast } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');

  const isReseller = currentUser?.role === 'RESELLER';
  const isPrivileged =
    currentUser?.role === 'SUPER_ADMIN' ||
    currentUser?.role === 'ADMIN' ||
    currentUser?.role === 'ORDER_MANAGER' ||
    currentUser?.role === 'FINANCE_MANAGER';

  const filteredOrders = (orders || []).filter(o => {
    const matchesSearch =
      o.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.customerPhone.includes(searchQuery) ||
      (o.customerDistrict && o.customerDistrict.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesStatus =
      selectedStatus === 'ALL' || o.orderStatus === selectedStatus;

    return matchesSearch && matchesStatus;
  });

  const statuses = [
    'ALL',
    'PENDING',
    'CONFIRMED',
    'PROCESSING',
    'PACKED',
    'SHIPPED',
    'DELIVERED',
    'CANCELLED'
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-indigo-400" />
            <span>{isReseller ? 'My Reseller Orders & Delivery Tracking' : 'Orders & Dispatch Management'}</span>
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            {isReseller
              ? 'Real-time fulfillment tracking, customer delivery statuses, and commission earnings.'
              : 'End-to-end dispatch workflow, courier integration (Steadfast/Pathao/RedX), and cash collection.'}
          </p>
        </div>

        <button
          onClick={onOpenOrderModal}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-md shadow-indigo-600/20"
        >
          <Plus className="w-4 h-4" />
          <span>{isReseller ? 'Place New Order' : 'Create Manual Order'}</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto pb-1 text-xs">
        {statuses.map(st => {
          const count =
            st === 'ALL'
              ? (orders || []).length
              : (orders || []).filter(o => o.orderStatus === st).length;
          return (
            <button
              key={st}
              onClick={() => setSelectedStatus(st)}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all shrink-0 cursor-pointer ${
                selectedStatus === st
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                  : 'bg-[#121212] border border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}
            >
              <span>{st.replace('_', ' ')}</span>
              <span className="ml-1.5 opacity-80 text-[10px]">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Search Input */}
      <div className="p-3 rounded-xl border border-slate-800 bg-[#121212] flex items-center gap-3 shadow-xs">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by Order ID (#ORD-...), customer name, or phone number..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-800 bg-white/5 text-slate-200 placeholder-slate-500 outline-none focus:ring-2 focus:ring-indigo-600"
          />
        </div>
      </div>

      {/* Orders Data Table */}
      <div className="rounded-2xl border border-slate-800 bg-[#121212] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-white/5 border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3 px-4">Order ID & Date</th>
                <th className="py-3 px-4">Customer & Destination</th>
                <th className="py-3 px-4">Items Summary</th>
                <th className="py-3 px-4 text-right">Total Payable</th>
                <th className="py-3 px-4 text-center">Payment</th>
                <th className="py-3 px-4">Courier / Tracking</th>
                <th className="py-3 px-4 text-center">Fulfillment Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800/80">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500">
                    No orders found matching the selected filter.
                  </td>
                </tr>
              ) : (
                filteredOrders.map(o => (
                  <tr
                    key={o.id}
                    className="hover:bg-white/5 transition-colors"
                  >
                    {/* Order ID & Date */}
                    <td className="py-3 px-4">
                      <div className="font-mono font-bold text-white">
                        {o.orderNumber}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {new Date(o.createdAt).toLocaleDateString()} ·{' '}
                        {new Date(o.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </td>

                    {/* Customer & Location */}
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-200">
                        {o.customerName}
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono flex items-center gap-1">
                        <span>{o.customerPhone}</span>
                        <span>· {o.customerDistrict}</span>
                      </div>
                    </td>

                    {/* Items */}
                    <td className="py-3 px-4">
                      <div className="text-slate-300 font-medium">
                        {o.items[0]?.title || 'Product item'}
                        {o.itemCount > 1 && ` +${o.itemCount - 1} more`}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {o.itemCount} unit(s)
                      </div>
                    </td>

                    {/* Total Amount */}
                    <td className="py-3 px-4 text-right font-mono font-bold text-white">
                      ৳{o.totalAmount.toLocaleString()}
                      {isReseller && o.resellerEarning !== undefined && (
                        <div className="text-[10px] text-emerald-400 font-semibold">
                          Earn: ৳{o.resellerEarning.toLocaleString()}
                        </div>
                      )}
                      {!isReseller && isPrivileged && o.totalProfit !== undefined && (
                        <div className="text-[10px] text-emerald-400 font-normal">
                          Profit: ৳{o.totalProfit.toLocaleString()}
                        </div>
                      )}
                    </td>

                    {/* Payment Status */}
                    <td className="py-3 px-4 text-center">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                          o.paymentStatus === 'PAID'
                            ? 'bg-emerald-950/60 text-emerald-400 border-emerald-800/40'
                            : 'bg-slate-800 border-slate-700 text-slate-300'
                        }`}
                      >
                        {o.paymentMethod.replace('_', ' ')}
                      </span>
                    </td>

                    {/* Courier & Tracking */}
                    <td className="py-3 px-4">
                      {o.shipment?.trackingNumber ? (
                        <div>
                          <div className="font-semibold text-slate-200">
                            {o.shipment.courier}
                          </div>
                          <div className="text-[10px] font-mono text-indigo-400">
                            #{o.shipment.trackingNumber}
                          </div>
                        </div>
                      ) : (
                        <span className="text-slate-500 text-[11px]">Unassigned</span>
                      )}
                    </td>

                    {/* Order Status */}
                    <td className="py-3 px-4 text-center">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                          o.orderStatus === 'DELIVERED'
                            ? 'bg-emerald-950/60 text-emerald-400 border-emerald-800/40'
                            : o.orderStatus === 'SHIPPED'
                            ? 'bg-blue-950/60 text-blue-400 border-blue-800/40'
                            : o.orderStatus === 'CANCELLED'
                            ? 'bg-rose-950/60 text-rose-400 border-rose-800/40'
                            : 'bg-amber-950/60 text-amber-400 border-amber-800/40'
                        }`}
                      >
                        {o.orderStatus}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setSelectedOrder(o)}
                          className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View Details</span>
                        </button>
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
