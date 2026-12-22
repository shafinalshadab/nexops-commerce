import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.js';
import { api } from '../../lib/api.js';
import { X, Plus, Trash2, ShoppingCart, User, MapPin, Truck, DollarSign, AlertCircle, CheckCircle2 } from 'lucide-react';

export const CreateOrderModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
}> = ({ isOpen, onClose }) => {
  const { currentUser, products, settings, reloadOrders, reloadInventory, showToast } = useApp();

  const isReseller = currentUser?.role === 'RESELLER';

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('+8801');
  const [customerDistrict, setCustomerDistrict] = useState('Dhaka');
  const [customerArea, setCustomerArea] = useState('Dhanmondi');
  const [customerAddress, setCustomerAddress] = useState('');
  const [customerNotes, setCustomerNotes] = useState('');

  const [selectedItems, setSelectedItems] = useState<{ productId: string; quantity: number }[]>([
    { productId: products[0]?.id || '', quantity: 1 }
  ]);

  const [shippingFee, setShippingFee] = useState<number>(
    settings?.defaultInsideDhakaDeliveryFee || 70
  );
  const [discount, setDiscount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<'CASH_ON_DELIVERY' | 'BKASH' | 'NAGAD' | 'BANK_TRANSFER'>('CASH_ON_DELIVERY');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleDistrictChange = (district: string) => {
    setCustomerDistrict(district);
    if (district.toLowerCase().includes('dhaka')) {
      setShippingFee(settings?.defaultInsideDhakaDeliveryFee || 70);
    } else {
      setShippingFee(settings?.defaultOutsideDhakaDeliveryFee || 130);
    }
  };

  const handleAddItem = () => {
    const available = products.find(p => !selectedItems.some(i => i.productId === p.id && p.stockQuantity > 0));
    if (available) {
      setSelectedItems([...selectedItems, { productId: available.id, quantity: 1 }]);
    } else if (products.length > 0) {
      setSelectedItems([...selectedItems, { productId: products[0].id, quantity: 1 }]);
    }
  };

  const handleRemoveItem = (index: number) => {
    if (selectedItems.length <= 1) return;
    setSelectedItems(selectedItems.filter((_, i) => i !== index));
  };

  const handleItemChange = (index: number, productId: string, quantity: number) => {
    const updated = [...selectedItems];
    updated[index] = { productId, quantity: Math.max(1, quantity) };
    setSelectedItems(updated);
  };

  // Calculations
  let subtotal = 0;
  let resellerEarnings = 0;
  let totalCost = 0;

  selectedItems.forEach(item => {
    const prod = products.find(p => p.id === item.productId);
    if (prod) {
      const price = prod.sellingPrice;
      const resPrice = prod.resellerPrice;
      subtotal += price * item.quantity;
      resellerEarnings += Math.max(0, (price - resPrice) * item.quantity);
      totalCost += (prod.costPrice || 0) * item.quantity;
    }
  });

  const totalAmount = Math.max(0, subtotal - discount + Number(shippingFee));
  const adminProfit = totalAmount - totalCost - Number(shippingFee) - (isReseller ? resellerEarnings : 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!customerName || !customerPhone || !customerAddress) {
      showToast('Customer name, phone, and delivery address are required', 'error');
      return;
    }

    if (selectedItems.length === 0) {
      showToast('Please add at least one product item', 'error');
      return;
    }

    // Check stock availability
    for (const item of selectedItems) {
      const prod = products.find(p => p.id === item.productId);
      if (prod && prod.stockQuantity < item.quantity && !settings?.allowNegativeInventory) {
        showToast(`Insufficient stock for "${prod.title}". Only ${prod.stockQuantity} available.`, 'error');
        return;
      }
    }

    try {
      setIsSubmitting(true);
      await api.createOrder({
        customerName,
        customerPhone,
        customerAddress,
        customerDistrict,
        customerArea,
        items: selectedItems,
        discount,
        shippingFee: Number(shippingFee),
        paymentMethod,
        customerNotes,
        isResellerOrder: isReseller
      });

      showToast('Order created and dispatched for fulfillment!', 'success');
      await reloadOrders();
      await reloadInventory();
      onClose();
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="fixed inset-0" onClick={onClose} />

      <div className="relative w-full max-w-4xl bg-[#121212] border border-slate-800 rounded-2xl shadow-2xl overflow-hidden z-10 flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${isReseller ? 'bg-emerald-500/20 text-emerald-400' : 'bg-indigo-500/20 text-indigo-400'}`}>
              <ShoppingCart className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                {isReseller ? 'Place Customer Order (Reseller Portal)' : 'Create Manual Order'}
              </h2>
              <p className="text-xs text-slate-400">
                {isReseller
                  ? 'Submit customer delivery details. Reseller margin is automatically calculated and credited.'
                  : 'Direct dispatch order entry with instant stock deduction and courier assignment.'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Customer & Delivery Info */}
            <div className="lg:col-span-6 space-y-4">
              <div className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-800 pb-2">
                <User className="w-4 h-4 text-indigo-400" />
                <span>Customer & Destination</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Recipient Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Mahfuzur Rahman"
                  value={customerName}
                  onChange={e => setCustomerName(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-700 bg-white/5 text-white placeholder-slate-500 outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Phone (Bangladesh) *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+8801700000000"
                    value={customerPhone}
                    onChange={e => setCustomerPhone(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-700 bg-white/5 text-white placeholder-slate-500 outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    District *
                  </label>
                  <select
                    value={customerDistrict}
                    onChange={e => handleDistrictChange(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-700 bg-[#1e1e1e] text-white outline-none focus:ring-2 focus:ring-indigo-600"
                  >
                    <option value="Dhaka">Dhaka (Inside ৳70)</option>
                    <option value="Chittagong">Chittagong (Outside ৳130)</option>
                    <option value="Sylhet">Sylhet (Outside ৳130)</option>
                    <option value="Rajshahi">Rajshahi (Outside ৳130)</option>
                    <option value="Khulna">Khulna (Outside ৳130)</option>
                    <option value="Barisal">Barisal (Outside ৳130)</option>
                    <option value="Rangpur">Rangpur (Outside ৳130)</option>
                    <option value="Mymensingh">Mymensingh (Outside ৳130)</option>
                    <option value="Comilla">Comilla (Outside ৳130)</option>
                    <option value="Bogra">Bogra (Outside ৳130)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Area / Thana
                </label>
                <input
                  type="text"
                  placeholder="e.g. Dhanmondi, Banani, Nasirabad, Zindabazar"
                  value={customerArea}
                  onChange={e => setCustomerArea(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-700 bg-white/5 text-white placeholder-slate-500 outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Full Delivery Address *
                </label>
                <textarea
                  rows={2}
                  required
                  placeholder="House #, Road #, Sector/Block, Landmark..."
                  value={customerAddress}
                  onChange={e => setCustomerAddress(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-700 bg-white/5 text-white placeholder-slate-500 outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Payment Method
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={e => setPaymentMethod(e.target.value as any)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-700 bg-[#1e1e1e] text-white outline-none focus:ring-2 focus:ring-indigo-600"
                  >
                    <option value="CASH_ON_DELIVERY">Cash on Delivery (COD)</option>
                    <option value="BKASH">bKash Mobile Payment</option>
                    <option value="NAGAD">Nagad Mobile Payment</option>
                    <option value="BANK_TRANSFER">Bank Deposit</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Delivery Courier
                  </label>
                  <select className="w-full px-3 py-2 text-sm rounded-lg border border-slate-700 bg-[#1e1e1e] text-white outline-none focus:ring-2 focus:ring-indigo-600">
                    <option value="STEADFAST">Steadfast Courier (Auto Tracking)</option>
                    <option value="PATHAO">Pathao Courier</option>
                    <option value="REDX">RedX Logistics</option>
                    <option value="PAPERFLY">Paperfly Express</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Right Column: Product Picker & Summary */}
            <div className="lg:col-span-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <div className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                  <ShoppingCart className="w-4 h-4 text-emerald-400" />
                  <span>Order Items ({selectedItems.length})</span>
                </div>
                <button
                  type="button"
                  onClick={handleAddItem}
                  className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Item</span>
                </button>
              </div>

              <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                {selectedItems.map((item, index) => {
                  const currentProd = products.find(p => p.id === item.productId);
                  return (
                    <div
                      key={index}
                      className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-800 bg-white/5"
                    >
                      <div className="flex-1">
                        <select
                          value={item.productId}
                          onChange={e => handleItemChange(index, e.target.value, item.quantity)}
                          className="w-full text-xs font-medium bg-[#1e1e1e] border border-slate-700 rounded-lg px-2.5 py-1.5 text-white outline-none focus:ring-2 focus:ring-indigo-600"
                        >
                          {products.map(p => (
                            <option key={p.id} value={p.id}>
                              {p.sku} - {p.title} (৳{p.sellingPrice} | Stock: {p.stockQuantity})
                            </option>
                          ))}
                        </select>
                        {currentProd && (
                          <div className="text-[11px] text-slate-400 mt-1 flex items-center justify-between px-1">
                            <span>
                              Unit: ৳{currentProd.sellingPrice.toLocaleString()}
                              {isReseller && ` (Reseller: ৳${currentProd.resellerPrice})`}
                            </span>
                            <span className={currentProd.stockQuantity > 0 ? 'text-emerald-400' : 'text-rose-400'}>
                              {currentProd.stockQuantity} in stock
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="w-20">
                        <input
                          type="number"
                          min="1"
                          max={currentProd ? currentProd.stockQuantity : 99}
                          value={item.quantity}
                          onChange={e => handleItemChange(index, item.productId, Number(e.target.value))}
                          className="w-full text-center text-xs font-bold bg-[#1e1e1e] border border-slate-700 rounded-lg py-1.5 text-white outline-none focus:ring-2 focus:ring-indigo-600"
                        />
                      </div>

                      {selectedItems.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(index)}
                          className="p-1.5 text-slate-400 hover:text-rose-400 rounded-md cursor-pointer transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Financial Calculation Box */}
              <div className="p-4 rounded-xl bg-white/5 border border-slate-800 space-y-2 text-xs">
                <div className="flex justify-between text-slate-400">
                  <span>Subtotal:</span>
                  <span className="font-semibold text-white">৳{subtotal.toLocaleString()}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Delivery Charge:</span>
                  <div className="w-24">
                    <input
                      type="number"
                      value={shippingFee}
                      onChange={e => setShippingFee(Number(e.target.value))}
                      className="w-full text-right font-mono font-semibold bg-[#1e1e1e] border border-slate-700 rounded px-2 py-0.5 text-xs text-white outline-none"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Discount (৳):</span>
                  <div className="w-24">
                    <input
                      type="number"
                      value={discount}
                      onChange={e => setDiscount(Number(e.target.value))}
                      className="w-full text-right font-mono font-semibold bg-[#1e1e1e] border border-slate-700 rounded px-2 py-0.5 text-xs text-white outline-none"
                    />
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-800 flex justify-between text-sm font-bold text-white">
                  <span>Total Payable:</span>
                  <span className="text-indigo-400 font-mono">
                    ৳{totalAmount.toLocaleString()}
                  </span>
                </div>

                {/* Reseller Earnings Projection */}
                {isReseller && (
                  <div className="mt-2 p-2.5 rounded-lg bg-emerald-950/40 border border-emerald-500/30 flex items-center justify-between text-emerald-400">
                    <span className="font-semibold">Your Net Reseller Earning:</span>
                    <span className="font-bold font-mono text-sm">৳{resellerEarnings.toLocaleString()}</span>
                  </div>
                )}

                {/* Admin Internal Profit Projection */}
                {!isReseller && currentUser?.role === 'SUPER_ADMIN' && (
                  <div className="mt-2 p-2.5 rounded-lg bg-amber-950/40 border border-amber-500/30 flex items-center justify-between text-amber-300">
                    <span className="font-semibold">Company Net Profit:</span>
                    <span className="font-bold font-mono text-sm">৳{adminProfit.toLocaleString()}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </form>

        {/* Footer */}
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
            className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-lg text-xs font-semibold transition-all shadow-md shadow-indigo-600/20 cursor-pointer flex items-center gap-2"
          >
            {isSubmitting ? (
              <span>Submitting Order...</span>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Confirm & Place Order</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
