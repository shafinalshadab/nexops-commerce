import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.js';
import { Reseller, ResellerTier } from '../../types.js';
import { api } from '../../lib/api.js';
import {
  Users2,
  DollarSign,
  Search,
  CheckCircle2,
  Clock,
  Download,
  Percent,
  Building2,
  Phone,
  MapPin,
  TrendingUp,
  CreditCard,
  ShieldCheck,
  Plus
} from 'lucide-react';

export const ResellersView: React.FC = () => {
  const { resellers, currentUser, reloadResellers, showToast } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedReseller, setSelectedReseller] = useState<Reseller | null>(null);
  const [payoutAmount, setPayoutAmount] = useState(5000);
  const [payoutMethod, setPayoutMethod] = useState<'BKASH' | 'BANK'>('BKASH');
  const [isProcessingPayout, setIsProcessingPayout] = useState(false);

  const isReseller = currentUser?.role === 'RESELLER';
  const isPrivileged =
    currentUser?.role === 'SUPER_ADMIN' ||
    currentUser?.role === 'ADMIN' ||
    currentUser?.role === 'RESELLER_MANAGER' ||
    currentUser?.role === 'FINANCE_MANAGER';

  const filteredResellers = (resellers || []).filter(
    r =>
      (r.businessName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (r.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (r.phone || '').includes(searchQuery) ||
      (r.district || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleUpdateTier = async (resellerId: string, newTier: ResellerTier) => {
    try {
      await api.updateReseller(resellerId, { pricingTier: newTier });
      showToast(`Updated tier to ${newTier}`, 'success');
      await reloadResellers();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleRequestPayout = () => {
    showToast(`Payout request of ৳${payoutAmount.toLocaleString()} via ${payoutMethod} submitted for Finance approval!`, 'success');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <Users2 className="w-5 h-5 text-indigo-400" />
            <span>{isReseller ? 'My Reseller Earnings & Account' : 'Reseller Partner Network'}</span>
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            {isReseller
              ? 'Commission earnings ledger, performance tier, and payout requests.'
              : 'Partner tiers, commission margins, sales volume, and financial payouts.'}
          </p>
        </div>
      </div>

      {/* Reseller Self Portal View */}
      {isReseller ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl border border-emerald-900/60 bg-emerald-950/20">
              <div className="text-xs text-emerald-400 font-semibold">
                Available Commission Balance
              </div>
              <div className="text-2xl sm:text-3xl font-black text-emerald-300 font-mono mt-1">
                ৳8,450
              </div>
              <div className="text-[11px] text-emerald-400/80 mt-2">
                Available for withdrawal to bKash / Bank
              </div>
            </div>

            <div className="p-5 rounded-2xl border border-slate-800 bg-[#121212]">
              <div className="text-xs text-slate-400 font-semibold">Your Assigned Partner Tier</div>
              <div className="text-2xl font-black text-indigo-400 mt-1">
                VIP PARTNER
              </div>
              <div className="text-[11px] text-slate-500 mt-2">
                Eligible for maximum wholesale discounts (15% - 25% margin)
              </div>
            </div>

            <div className="p-5 rounded-2xl border border-slate-800 bg-[#121212]">
              <div className="text-xs text-slate-400 font-semibold">Total Lifetime Earnings</div>
              <div className="text-2xl font-black text-white font-mono mt-1">
                ৳34,200
              </div>
              <div className="text-[11px] text-slate-500 mt-2">Across 24 fulfilled orders</div>
            </div>
          </div>

          {/* Request Payout Box */}
          <div className="p-6 rounded-2xl border border-slate-800 bg-[#121212] space-y-4 max-w-xl">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-emerald-400" />
              <span>Request Commission Payout</span>
            </h2>
            <p className="text-xs text-slate-400">
              Payouts are processed daily to your verified Bangladeshi mobile banking or bank account.
            </p>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Payout Amount (BDT ৳)
                </label>
                <input
                  type="number"
                  min="500"
                  max="8450"
                  value={payoutAmount}
                  onChange={e => setPayoutAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono font-bold rounded-lg border border-slate-700 bg-white/5 text-white outline-none focus:ring-2 focus:ring-indigo-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Payout Channel
                </label>
                <select
                  value={payoutMethod}
                  onChange={e => setPayoutMethod(e.target.value as any)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-700 bg-white/5 text-white outline-none focus:ring-2 focus:ring-indigo-600 cursor-pointer"
                >
                  <option value="BKASH" className="bg-[#121212]">bKash (+8801711-223344)</option>
                  <option value="BANK" className="bg-[#121212]">BRAC Bank (Acc: 150120...)</option>
                </select>
              </div>
            </div>

            <button
              onClick={handleRequestPayout}
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold cursor-pointer transition-all shadow-md shadow-emerald-950/40"
            >
              Submit Payout Request
            </button>
          </div>
        </div>
      ) : (
        /* Admin Resellers Management Directory */
        <div className="space-y-4">
          <div className="p-3 rounded-xl border border-slate-800 bg-[#121212] flex items-center justify-between gap-3 shadow-xs">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search reseller by business name, contact person, phone or district..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-800 bg-white/5 text-slate-200 placeholder-slate-500 outline-none focus:ring-2 focus:ring-indigo-600"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#121212] overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-white/5 border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="py-3 px-4">Reseller Business & Contact</th>
                    <th className="py-3 px-4">Location</th>
                    <th className="py-3 px-4 text-center">Assigned Tier</th>
                    <th className="py-3 px-4 text-right">Lifetime Sales</th>
                    <th className="py-3 px-4 text-right">Earned Commission</th>
                    <th className="py-3 px-4 text-right">Pending Payout</th>
                    <th className="py-3 px-4 text-center">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-800/80">
                  {filteredResellers.map(r => (
                    <tr key={r.id} className="hover:bg-white/5 transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-bold text-white">{r.businessName}</div>
                        <div className="text-[11px] text-slate-400 font-mono flex items-center gap-1.5 mt-0.5">
                          <span>{r.name}</span>
                          <span>· {r.phone}</span>
                        </div>
                      </td>

                      <td className="py-3 px-4 text-slate-400 font-medium">
                        {r.district}
                      </td>

                      <td className="py-3 px-4 text-center">
                        <select
                          value={r.pricingTier}
                          onChange={e => handleUpdateTier(r.id, e.target.value as ResellerTier)}
                          className="px-2 py-1 rounded-md text-[11px] font-bold bg-indigo-950/80 border border-indigo-800/60 text-indigo-300 outline-none cursor-pointer"
                        >
                          <option value="VIP" className="bg-[#121212]">VIP (20% margin)</option>
                          <option value="PREMIUM" className="bg-[#121212]">PREMIUM (15% margin)</option>
                          <option value="STANDARD" className="bg-[#121212]">STANDARD (10% margin)</option>
                          <option value="WHOLESALE" className="bg-[#121212]">WHOLESALE (Bulk)</option>
                        </select>
                      </td>

                      <td className="py-3 px-4 text-right font-mono font-bold text-white">
                        ৳{r.totalSales.toLocaleString()}
                        <div className="text-[10px] text-slate-500 font-normal">{r.totalOrders} orders</div>
                      </td>

                      <td className="py-3 px-4 text-right font-mono text-slate-300 font-semibold">
                        ৳{r.commissionEarned.toLocaleString()}
                      </td>

                      <td className="py-3 px-4 text-right font-mono font-bold text-amber-400">
                        ৳{r.pendingPayout.toLocaleString()}
                      </td>

                      <td className="py-3 px-4 text-center">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold border bg-emerald-950/60 text-emerald-400 border-emerald-800/40">
                          {r.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
