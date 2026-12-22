import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.js';
import { History, Search, Filter, ShieldCheck, UserCheck } from 'lucide-react';

export const AuditLogsView: React.FC = () => {
  const { auditLogs } = useApp();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredLogs = (auditLogs || []).filter(
    l =>
      (l.userName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (l.action || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (l.entity || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (l.entityId || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
          <History className="w-5 h-5 text-indigo-400" />
          <span>System Audit Trail & Security Logs</span>
        </h1>
        <p className="text-xs text-slate-400 mt-0.5">
          Tamper-evident, immutable activity tracking across price edits, stock updates, user roles, and order fulfillment.
        </p>
      </div>

      {/* Search Input */}
      <div className="p-3 rounded-xl border border-slate-800 bg-[#121212] flex items-center gap-3 shadow-xs">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search audit trail by user, action (e.g. ORDER_CREATED, PRODUCT_UPDATED), or target SKU..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-800 bg-white/5 text-slate-200 placeholder-slate-500 outline-none focus:ring-2 focus:ring-indigo-600"
          />
        </div>
      </div>

      {/* Logs Table */}
      <div className="rounded-2xl border border-slate-800 bg-[#121212] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-white/5 border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">User / Actor</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Target Entity</th>
                <th className="py-3 px-4">Changes & Metadata</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800/80">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">
                    No audit logs matching query.
                  </td>
                </tr>
              ) : (
                filteredLogs.map(l => (
                  <tr key={l.id} className="hover:bg-white/5 transition-colors">
                    <td className="py-3 px-4 text-slate-400 font-mono text-[11px]">
                      {new Date(l.timestamp).toLocaleDateString()} {new Date(l.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="py-3 px-4 font-bold text-white">
                      {l.userName}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700">
                        {l.userRole}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono font-semibold text-indigo-400">
                      {l.action}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-400">
                      {l.entity} ({l.entityId})
                    </td>
                    <td className="py-3 px-4 text-slate-400 font-mono text-[10px] max-w-xs truncate">
                      {l.newValue
                        ? JSON.stringify(l.newValue)
                        : l.oldValue
                        ? `Previous: ${JSON.stringify(l.oldValue)}`
                        : '—'}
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
