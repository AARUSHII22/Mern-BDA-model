import { useState, useEffect, useMemo, useCallback } from 'react';
import { Pencil, Trash2, AlertCircle, Plus, X } from 'lucide-react';
import toast from 'react-hot-toast';

import api                           from '../api/axios';
import { formatCurrencyShort }       from '../utils/formatCurrency';
import Avatar                        from '../components/Avatar';
import ConfirmDialog                 from '../components/ConfirmDialog';
import EmptyState                    from '../components/EmptyState';
import { SkeletonTable }             from '../components/Skeleton';

// ─── Stage config ─────────────────────────────────────────────────────────────
const STAGE_CONFIG = {
  'negotiation':   { label: 'Negotiation',   color: 'bg-yellow-100 text-yellow-700' },
  'contract-sent': { label: 'Contract Sent', color: 'bg-blue-100 text-blue-700'    },
  'closed-won':    { label: 'Closed Won',    color: 'bg-green-100 text-green-700'  },
  'closed-lost':   { label: 'Closed Lost',   color: 'bg-red-100 text-red-700'      },
};
const STAGES = Object.keys(STAGE_CONFIG);

const BLANK = {
  title: '', leadId: '', value: '', stage: 'negotiation',
  probability: 50, assignedTo: '', closeDate: '', notes: '',
};

// ─── StageBadge ───────────────────────────────────────────────────────────────
const StageBadge = ({ stage }) => {
  const cfg = STAGE_CONFIG[stage] || { label: stage, color: 'bg-gray-100 text-gray-600' };
  return <span className={`badge ${cfg.color}`}>{cfg.label}</span>;
};

// ─── KPI Card ─────────────────────────────────────────────────────────────────
const KPICard = ({ label, value }) => (
  <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 text-center">
    <p className="text-2xl font-bold text-gray-900">{value}</p>
    <p className="text-sm text-gray-500 mt-1">{label}</p>
  </div>
);

// ─── Deals Page ───────────────────────────────────────────────────────────────
const Deals = () => {
  const [deals,      setDeals]      = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [users,      setUsers]      = useState([]);
  const [leads,      setLeads]      = useState([]);

  const [form,       setForm]       = useState(BLANK);
  const [formMode,   setFormMode]   = useState('add');
  const [editingId,  setEditingId]  = useState(null);
  const [saving,     setSaving]     = useState(false);

  const [error,      setError]      = useState(null);
  const [deleteId,   setDeleteId]   = useState(null);
  const [showConfirm,setShowConfirm]= useState(false);
  const [deleting,   setDeleting]   = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  // ── Initial data fetch ───────────────────────────────────────────────
  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [dr, ur, lr] = await Promise.all([
        api.get('/deals'),
        api.get('/users'),
        api.get('/leads?limit=100'),
      ]);
      setDeals(dr.data.deals  || []);
      setUsers(ur.data.users  || []);
      setLeads(lr.data.leads  || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load deals');
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // ── KPIs ─────────────────────────────────────────────────────────────
  const kpis = useMemo(() => {
    const total     = deals.length;
    const totalVal  = deals.reduce((s, d) => s + (d.value || 0), 0);
    const avgSize   = total ? Math.round(totalVal / total) : 0;
    const wonCount  = deals.filter((d) => d.stage === 'closed-won').length;
    const winRate   = total ? ((wonCount / total) * 100).toFixed(1) : '0.0';
    return { total, totalVal, avgSize, winRate };
  }, [deals]);

  // ── Row click → populate edit form ────────────────────────────────────
  const handleRowClick = (deal) => {
    setFormMode('edit');
    setEditingId(deal._id);
    setForm({
      title:       deal.title,
      leadId:      deal.lead?._id || '',
      value:       deal.value || '',
      stage:       deal.stage,
      probability: deal.probability ?? 50,
      assignedTo:  deal.assignedTo?._id || '',
      closeDate:   deal.closeDate ? deal.closeDate.slice(0, 10) : '',
      notes:       deal.notes || '',
    });
  };

  const resetForm = () => {
    setForm(BLANK);
    setFormMode('add');
    setEditingId(null);
  };

  // ── Submit ────────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      title:       form.title,
      lead:        form.leadId || undefined,
      value:       Number(form.value) || 0,
      stage:       form.stage,
      probability: Number(form.probability),
      assignedTo:  form.assignedTo || undefined,
      closeDate:   form.closeDate  || undefined,
      notes:       form.notes,
    };
    try {
      if (formMode === 'add') {
        const res = await api.post('/deals', payload);
        setDeals((prev) => [res.data.deal, ...prev]);
        toast.success('Deal created!');
        resetForm();
      } else {
        const res = await api.put(`/deals/${editingId}`, payload);
        setDeals((prev) => prev.map((d) => d._id === editingId ? res.data.deal : d));
        toast.success('Deal updated!');
        resetForm();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save deal');
    } finally {
      setSaving(false);
    }
  };

  // ── Delete ────────────────────────────────────────────────────────────
  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/deals/${deleteId}`);
      setDeals((prev) => prev.filter((d) => d._id !== deleteId));
      setShowConfirm(false);
      if (editingId === deleteId) resetForm();
      toast.success('Deal deleted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setDeleting(false);
    }
  };

  // ── Close-date helper ─────────────────────────────────────────────────
  const isPastDue = (dateStr, stage) => {
    if (!dateStr || stage === 'closed-won' || stage === 'closed-lost') return false;
    return new Date(dateStr) < new Date();
  };

  return (
    <div>
      {/* ── KPI Strip ──────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <KPICard label="Total Deals"   value={kpis.total} />
        <KPICard label="Total Value"   value={formatCurrencyShort(kpis.totalVal)} />
        <KPICard label="Avg Deal Size" value={formatCurrencyShort(kpis.avgSize)} />
        <KPICard label="Win Rate"      value={`${kpis.winRate}%`} />
      </div>

      {/* ── Main Grid ──────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* ── Left: Deals table ──────────────────────────────────────── */}
        <div className="lg:col-span-2 card p-0 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-semibold text-gray-800">All Deals</h3>
            <span className="text-xs text-gray-400">{deals.length} deals</span>
          </div>

          {error ? (
            <div className="bg-red-50 border border-red-200 text-red-800 rounded-xl p-4 flex items-center justify-between m-4">
              <div className="flex items-center gap-2">
                <span className="font-medium">Error:</span>
                <span>{error}</span>
              </div>
              <button
                onClick={load}
                className="btn-secondary text-xs py-1 px-3 border-red-300 hover:bg-red-100 text-red-800 font-medium"
              >
                Retry
              </button>
            </div>
          ) : loading ? (
            <div className="p-4">
              <SkeletonTable />
            </div>
          ) : deals.length === 0 ? (
            <EmptyState
              icon={AlertCircle}
              title="No deals yet"
              subtitle="Get started by creating your first deal in the form."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wide">
                    <th className="px-4 py-3 text-left">Deal</th>
                    <th className="px-4 py-3 text-left">Lead</th>
                    <th className="px-4 py-3 text-left">Stage</th>
                    <th className="px-4 py-3 text-right">Value</th>
                    <th className="px-4 py-3 text-left w-36">Probability</th>
                    <th className="px-4 py-3 text-left">Assigned</th>
                    <th className="px-4 py-3 text-left">Close Date</th>
                    <th className="px-4 py-3 w-16"></th>
                  </tr>
                </thead>
                <tbody>
                  {deals.map((deal) => {
                    const pastDue  = isPastDue(deal.closeDate, deal.stage);
                    const isActive = editingId === deal._id;
                    return (
                      <tr key={deal._id}
                        onClick={() => handleRowClick(deal)}
                        className={`table-row ${isActive ? 'bg-indigo-50' : ''}`}>
                        {/* Title */}
                        <td className="px-4 py-3">
                          <p className="font-medium text-gray-800 truncate max-w-[140px]">{deal.title}</p>
                        </td>
                        {/* Lead */}
                        <td className="px-4 py-3 text-gray-500 truncate max-w-[120px]">
                          {deal.lead?.title || <span className="text-gray-300">—</span>}
                        </td>
                        {/* Stage */}
                        <td className="px-4 py-3">
                          <StageBadge stage={deal.stage} />
                        </td>
                        {/* Value */}
                        <td className="px-4 py-3 text-right font-semibold text-green-600 whitespace-nowrap">
                          {formatCurrencyShort(deal.value)}
                        </td>
                        {/* Probability bar */}
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 bg-gray-200 rounded-full h-2 min-w-[60px]">
                              <div
                                className="bg-indigo-500 h-2 rounded-full transition-all"
                                style={{ width: `${deal.probability ?? 0}%` }}
                              />
                            </div>
                            <span className="text-xs text-gray-500 w-8 text-right flex-shrink-0">
                              {deal.probability ?? 0}%
                            </span>
                          </div>
                        </td>
                        {/* Assigned */}
                        <td className="px-4 py-3">
                          {deal.assignedTo ? (
                            <div className="flex items-center gap-2">
                              <Avatar name={deal.assignedTo.name || ''} size="sm" />
                              <span className="text-xs text-gray-600 truncate max-w-[80px]">
                                {deal.assignedTo.name}
                              </span>
                            </div>
                          ) : <span className="text-gray-300 text-xs">—</span>}
                        </td>
                        {/* Close date */}
                        <td className="px-4 py-3 whitespace-nowrap">
                          {deal.closeDate ? (
                            <span className={`flex items-center gap-1 text-xs ${pastDue ? 'text-red-500' : 'text-gray-600'}`}>
                              {pastDue && <AlertCircle size={12} />}
                              {new Date(deal.closeDate).toLocaleDateString('en-IN')}
                            </span>
                          ) : <span className="text-gray-300 text-xs">—</span>}
                        </td>
                        {/* Actions */}
                        <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleRowClick(deal)}
                              className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                            >
                              <Pencil size={13} />
                            </button>
                            <button
                              onClick={() => { setDeleteId(deal._id); setShowConfirm(true); }}
                              className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* ── Right: Form panel ──────────────────────────────────────── */}
        <div className="lg:col-span-1">
          <div className="card">
            {/* Form header */}
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-800">
                {formMode === 'add' ? 'New Deal' : 'Edit Deal'}
              </h3>
              {formMode === 'edit' && (
                <button onClick={resetForm} className="text-gray-400 hover:text-gray-600">
                  <X size={16} />
                </button>
              )}
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              {/* Title */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Deal Title *</label>
                <input className="input" required placeholder="e.g. Bharat Forge – CNC Supply"
                  value={form.title} onChange={set('title')} />
              </div>

              {/* Lead */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Linked Lead</label>
                <select className="input" value={form.leadId} onChange={set('leadId')}>
                  <option value="">— Select lead —</option>
                  {leads.map((l) => (
                    <option key={l._id} value={l._id}>{l.title}</option>
                  ))}
                </select>
              </div>

              {/* Value */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Value (₹) *</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">₹</span>
                  <input className="input pl-7" type="number" min="0" required
                    placeholder="500000" value={form.value} onChange={set('value')} />
                </div>
              </div>

              {/* Stage */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Stage</label>
                <select className="input" value={form.stage} onChange={set('stage')}>
                  {STAGES.map((s) => (
                    <option key={s} value={s}>{STAGE_CONFIG[s].label}</option>
                  ))}
                </select>
              </div>

              {/* Probability slider */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Probability
                  <span className="ml-2 text-indigo-600 font-semibold">{form.probability}%</span>
                </label>
                <input
                  type="range" min="0" max="100" step="1"
                  value={form.probability}
                  onChange={(e) => setForm((f) => ({ ...f, probability: Number(e.target.value) }))}
                  className="w-full h-2 bg-gray-200 rounded-full appearance-none cursor-pointer accent-indigo-600"
                />
                <div className="flex justify-between text-xs text-gray-400 mt-1">
                  <span>0%</span><span>50%</span><span>100%</span>
                </div>
              </div>

              {/* Assigned To */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Assigned To</label>
                <select className="input" value={form.assignedTo} onChange={set('assignedTo')}>
                  <option value="">Unassigned</option>
                  {users.map((u) => (
                    <option key={u._id} value={u._id}>{u.name}</option>
                  ))}
                </select>
              </div>

              {/* Close Date */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Close Date</label>
                <input className="input" type="date" value={form.closeDate} onChange={set('closeDate')} />
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Notes</label>
                <textarea className="input resize-none" rows={3}
                  placeholder="Any deal notes…" value={form.notes} onChange={set('notes')} />
              </div>

              {/* Buttons */}
              {formMode === 'edit' ? (
                <div className="flex gap-2 pt-1">
                  <button type="button" className="btn-secondary flex-1" onClick={resetForm} disabled={saving}>
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary flex-1 flex items-center justify-center gap-2" disabled={saving}>
                    {saving
                      ? <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin"/>
                      : null}
                    Save Changes
                  </button>
                </div>
              ) : (
                <button type="submit" className="btn-primary w-full flex items-center justify-center gap-2 mt-1" disabled={saving}>
                  {saving
                    ? <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin"/>
                    : <Plus size={15} />}
                  Add Deal
                </button>
              )}
            </form>
          </div>
        </div>
      </div>

      {/* Delete confirm */}
      <ConfirmDialog
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleDelete}
        isLoading={deleting}
        title="Delete Deal?"
        message="This deal will be permanently removed."
      />
    </div>
  );
};

export default Deals;
