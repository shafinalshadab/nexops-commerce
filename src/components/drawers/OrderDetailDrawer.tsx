import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.js';
import { Order, OrderStatus, CourierService } from '../../types.js';
import { api } from '../../lib/api.js';
import {
  X,
  Printer,
  Truck,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  User,
  DollarSign,
  Lock,
  PackageCheck,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';

export const OrderDetailDrawer: React.FC = () => {
  const { selectedOrder, setSelectedOrder, currentUser, reloadOrders, reloadInventory, showToast } = useApp();

  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [courierService, setCourierService] = useState<CourierService>('STEADFAST');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [showInvoicePrint, setShowInvoicePrint] = useState(false);

  if (!selectedOrder) return null;

  const isPrivileged =
    currentUser?.role === 'SUPER_ADMIN' ||
    currentUser?.role === 'ADMIN' ||
    currentUser?.role === 'ORDER_MANAGER' ||
    currentUser?.role === 'FINANCE_MANAGER';

  const isReseller = currentUser?.role === 'RESELLER';

  const handleStatusChange = async (newStatus: OrderStatus) => {
    try {
      setIsUpdatingStatus(true);
      const res = await api.updateOrderStatus(selectedOrder.id, newStatus);
      setSelectedOrder(res.order);
      await reloadOrders();
      showToast(`Order status updated to ${newStatus}`, 'success');
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleUpdateShipment = async () => {
    if (!trackingNumber) {
      showToast('Please enter a tracking number', 'warning');
      return;
    }

    try {
      const res = await api.updateShipment(
        selectedOrder.id,
        courierService,
        trackingNumber,
        selectedOrder.shippingFee
      );
      setSelectedOrder(res.order);
      await reloadOrders();
      showToast(`Shipment dispatched via ${courierService}!`, 'success');
      setTrackingNumber('');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const statuses: OrderStatus[] = [
    'PENDING',
    'CONFIRMED',
    'PROCESSING',
    'PACKED',
    'SHIPPED',
    'DELIVERED',
    'CANCELLED',
    'RETURNED'
  ];

  return (
    <>
      <div className="fixed inset-0 z-50 overflow-hidden animate-in fade-in duration-150">
        <div className="absolute inset-0 bg-black/80 backdrop-blur-xs" onClick={() => setSelectedOrder(null)} />

        <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
          <div className="w-screen max-w-lg bg-[#121212] border-l border-slate-800 shadow-2xl flex flex-col">
            {/* Header */}
            <div className="p-5 border-b border-slate-800 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-bold text-white">
                    {selectedOrder.orderNumber}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      selectedOrder.orderStatus === 'DELIVERED'
                        ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-500/30'
                        : selectedOrder.orderStatus === 'SHIPPED'
                        ? 'bg-blue-950/60 text-blue-400 border border-blue-500/30'
                        : selectedOrder.orderStatus === 'CANCELLED'
                        ? 'bg-rose-950/60 text-rose-400 border border-rose-500/30'
                        : 'bg-amber-950/60 text-amber-400 border border-amber-500/30'
                    }`}
                  >
                    {selectedOrder.orderStatus}
                  </span>
                </div>
                <div className="text-xs text-slate-400 mt-0.5">
                  Placed on {new Date(selectedOrder.createdAt).toLocaleDateString()} at{' '}
                  {new Date(selectedOrder.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowInvoicePrint(true)}
                  className="p-2 rounded-lg border border-slate-800 hover:bg-white/10 text-slate-300 hover:text-white cursor-pointer transition-colors"
                  title="Print Invoice / Packing Slip"
                >
                  <Printer className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Order Status Workflow (Admin editable) */}
              {isPrivileged && (
                <div className="p-4 rounded-xl border border-slate-800 bg-white/5 space-y-3">
                  <div className="text-xs font-bold text-white uppercase tracking-wider">
                    Fulfillment Workflow
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {statuses.map(st => (
                      <button
                        key={st}
                        onClick={() => handleStatusChange(st)}
                        disabled={isUpdatingStatus}
                        className={`py-1.5 px-2 rounded-md text-[11px] font-semibold transition-all cursor-pointer ${
                          selectedOrder.orderStatus === st
                            ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                            : 'bg-[#1e1e1e] border border-slate-700 text-slate-300 hover:border-slate-500 hover:text-white'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Courier & Tracking Information */}
              <div className="p-4 rounded-xl border border-slate-800 bg-white/5 space-y-3">
                <div className="flex items-center justify-between text-xs font-bold text-white uppercase tracking-wider">
                  <span className="flex items-center gap-1.5">
                    <Truck className="w-4 h-4 text-indigo-400" />
                    <span>Courier & Delivery Tracking</span>
                  </span>
                  {selectedOrder.shipment && (
                    <span className="font-mono text-[10px] text-slate-400">
                      Charge: ৳{selectedOrder.shipment.shippingCharge}
                    </span>
                  )}
                </div>

                {selectedOrder.shipment?.trackingNumber ? (
                  <div className="p-3 rounded-lg bg-[#1e1e1e] border border-slate-700 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-slate-200">
                        {selectedOrder.shipment.courier} Logistics
                      </div>
                      <div className="text-[11px] font-mono text-indigo-400 mt-0.5">
                        Tracking ID: {selectedOrder.shipment.trackingNumber}
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-950/60 text-blue-400 border border-blue-500/30">
                      {selectedOrder.shipment.status}
                    </span>
                  </div>
                ) : isPrivileged ? (
                  <div className="space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={courierService}
                        onChange={e => setCourierService(e.target.value as any)}
                        className="text-xs px-2 py-1.5 rounded-lg border border-slate-700 bg-[#1e1e1e] text-white outline-none focus:ring-2 focus:ring-indigo-600"
                      >
                        <option value="STEADFAST">Steadfast Courier</option>
                        <option value="PATHAO">Pathao Courier</option>
                        <option value="REDX">RedX Logistics</option>
                        <option value="PAPERFLY">Paperfly Express</option>
                      </select>
                      <input
                        type="text"
                        placeholder="Tracking / Waybill ID"
                        value={trackingNumber}
                        onChange={e => setTrackingNumber(e.target.value)}
                        className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-700 bg-[#1e1e1e] text-white placeholder-slate-500 outline-none focus:ring-2 focus:ring-indigo-600"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleUpdateShipment}
                      className="w-full py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold cursor-pointer shadow-md shadow-indigo-600/20 transition-colors"
                    >
                      Assign Courier & Generate Dispatch
                    </button>
                  </div>
                ) : (
                  <div className="text-xs text-slate-400">Awaiting shipment dispatch by warehouse.</div>
                )}
              </div>

              {/* Customer & Address Details */}
              <div className="p-4 rounded-xl border border-slate-800 bg-white/5 space-y-2">
                <div className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  <span>Customer Information</span>
                </div>
                <div className="text-sm font-semibold text-white">
                  {selectedOrder.customerName}
                </div>
                <div className="text-xs text-slate-300 flex items-center gap-1.5">
                  <Phone className="w-3 h-3 text-slate-400" />
                  <span className="font-mono">{selectedOrder.customerPhone}</span>
                </div>
                <div className="text-xs text-slate-300 flex items-start gap-1.5">
                  <MapPin className="w-3 h-3 text-slate-400 shrink-0 mt-0.5" />
                  <span>
                    {selectedOrder.customerAddress}, {selectedOrder.customerArea}, {selectedOrder.customerDistrict}
                  </span>
                </div>

                {selectedOrder.customerNotes && (
                  <div className="pt-2 mt-2 border-t border-slate-800 text-xs text-slate-400 italic">
                    &quot;{selectedOrder.customerNotes}&quot;
                  </div>
                )}
              </div>

              {/* Order Items */}
              <div className="space-y-3">
                <div className="text-xs font-bold text-white uppercase tracking-wider">
                  Ordered Items ({selectedOrder.itemCount})
                </div>
                <div className="divide-y divide-slate-800">
                  {selectedOrder.items.map(it => (
                    <div key={it.id} className="py-3 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-3">
                        <img
                          src={it.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100'}
                          alt=""
                          className="w-10 h-10 rounded-lg object-cover bg-white/5 border border-slate-800"
                        />
                        <div>
                          <div className="font-semibold text-white">{it.title}</div>
                          <div className="text-[11px] text-slate-400 font-mono">
                            {it.sku} · Qty: {it.quantity} × ৳{it.unitPrice.toLocaleString()}
                          </div>
                        </div>
                      </div>
                      <div className="font-bold text-white font-mono">
                        ৳{it.subtotal.toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Financial Calculation Breakdown */}
              <div className="p-4 rounded-xl bg-white/5 border border-slate-800 space-y-2 text-xs">
                <div className="flex justify-between text-slate-400">
                  <span>Subtotal:</span>
                  <span className="font-mono font-semibold text-white">
                    ৳{selectedOrder.subtotal.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Delivery Charge:</span>
                  <span className="font-mono font-semibold text-white">
                    ৳{selectedOrder.shippingFee.toLocaleString()}
                  </span>
                </div>
                {selectedOrder.discount > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Discount:</span>
                    <span className="font-mono font-semibold">-৳{selectedOrder.discount.toLocaleString()}</span>
                  </div>
                )}
                <div className="pt-2 border-t border-slate-800 flex justify-between text-sm font-bold text-white">
                  <span>Total Amount:</span>
                  <span className="font-mono text-indigo-400">
                    ৳{selectedOrder.totalAmount.toLocaleString()}
                  </span>
                </div>

                {/* Reseller View: Earning */}
                {selectedOrder.isResellerOrder && selectedOrder.resellerEarning !== undefined && (
                  <div className="mt-2 p-2.5 rounded-lg bg-emerald-950/40 border border-emerald-500/30 flex items-center justify-between text-emerald-400">
                    <span className="font-semibold">Reseller Earning Credited:</span>
                    <span className="font-bold font-mono text-sm">
                      ৳{selectedOrder.resellerEarning.toLocaleString()}
                    </span>
                  </div>
                )}

                {/* Admin View: Profit (Strictly protected) */}
                {isPrivileged && selectedOrder.totalProfit !== undefined && (
                  <div className="mt-2 p-2.5 rounded-lg bg-amber-950/40 border border-amber-500/30 flex items-center justify-between text-amber-300">
                    <span className="font-semibold">Company Net Profit:</span>
                    <span className="font-bold font-mono text-sm">
                      ৳{selectedOrder.totalProfit.toLocaleString()}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Printable Invoice Modal */}
      {showInvoicePrint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
          <div className="relative w-full max-w-2xl bg-[#121212] border border-slate-800 text-white p-8 rounded-2xl shadow-2xl space-y-6">
            <div className="flex justify-between items-start border-b border-slate-800 pb-4">
              <div>
                <h2 className="text-xl font-black tracking-tight text-white">NexOps Commerce Ltd.</h2>
                <p className="text-xs text-slate-400">Dhaka, Bangladesh · Tax ID: 88921-BD-2026</p>
              </div>
              <div className="text-right">
                <span className="text-xs font-bold font-mono px-2.5 py-1 bg-white/5 border border-slate-700 text-indigo-400 rounded">
                  INVOICE #{selectedOrder.orderNumber}
                </span>
                <div className="text-xs text-slate-400 mt-1">Date: {new Date(selectedOrder.createdAt).toLocaleDateString()}</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <div className="font-bold text-slate-300 uppercase">Customer Information:</div>
                <div className="font-semibold text-white mt-1">{selectedOrder.customerName}</div>
                <div className="text-slate-400">{selectedOrder.customerPhone}</div>
                <div className="text-slate-400">{selectedOrder.customerAddress}, {selectedOrder.customerDistrict}</div>
              </div>
              <div>
                <div className="font-bold text-slate-300 uppercase">Payment & Delivery:</div>
                <div className="mt-1 text-slate-300">Method: <span className="font-semibold text-white">{selectedOrder.paymentMethod}</span></div>
                <div className="text-slate-300">Status: <span className="font-semibold text-white">{selectedOrder.paymentStatus}</span></div>
                <div className="text-slate-300">Courier: <span className="font-semibold text-white">{selectedOrder.shipment?.courier || 'Standard'}</span></div>
              </div>
            </div>

            {/* Table */}
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-2 font-medium">Item Description</th>
                  <th className="py-2 text-center font-medium">Qty</th>
                  <th className="py-2 text-right font-medium">Unit Price</th>
                  <th className="py-2 text-right font-medium">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {selectedOrder.items.map(it => (
                  <tr key={it.id}>
                    <td className="py-2.5 font-medium text-white">{it.title} ({it.sku})</td>
                    <td className="py-2.5 text-center text-slate-300">{it.quantity}</td>
                    <td className="py-2.5 text-right font-mono text-slate-300">৳{it.unitPrice.toLocaleString()}</td>
                    <td className="py-2.5 text-right font-mono font-bold text-white">৳{it.subtotal.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Totals */}
            <div className="border-t border-slate-800 pt-3 flex justify-between items-center text-sm font-bold">
              <div className="text-slate-400">Delivery: ৳{selectedOrder.shippingFee}</div>
              <div className="text-base text-indigo-400 font-mono">Total Paid: ৳{selectedOrder.totalAmount.toLocaleString()}</div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
              <button
                onClick={() => setShowInvoicePrint(false)}
                className="px-4 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer transition-colors"
              >
                Close
              </button>
              <button
                onClick={() => {
                  window.print();
                }}
                className="px-5 py-1.5 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-500 shadow-md shadow-indigo-600/20 cursor-pointer transition-colors"
              >
                Print Slip
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
