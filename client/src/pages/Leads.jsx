import { useState, useEffect, useMemo, useCallback } from 'react';
import { useReactTable, getCoreRowModel, flexRender } from '@tanstack/react-table';
import { format } from 'date-fns';
import { Pencil, Trash2, Search, Users, X, Plus, Download, ChevronLeft, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';

import api                                from '../api/axios';
import { useAuth }                        from '../context/AuthContext';
import formatCurrency                     from '../utils/formatCurrency';
import exportCSV                          from '../utils/exportCSV';
import useDebounce                        from '../hooks/useDebounce';
import StatusBadge                        from '../components/StatusBadge';
import PriorityBadge                      from '../components/PriorityBadge';
import Avatar                             from '../components/Avatar';
import Modal                              from '../components/Modal';
import ConfirmDialog                      from '../components/ConfirmDialog';
import EmptyState                         from '../components/EmptyState';
import { SkeletonTable }                  from '../components/Skeleton';
import { LeadForm, LeadDetailPanel }      from './LeadComponents';

// ─── Constants ───────────────────────────────────────────────────────────────
const STATUSES  = ['new','contacted','qualified','proposal','won','lost'];
const BLANK     = { title:'', company:'', contactName:'', phone:'', email:'',
                    status:'new', value:'', priority:'medium', source:'other',
                    assignedTo:'', expectedCloseDate:'' };

// ─── Pagination helper ────────────────────────────────────────────────────────
const pageNumbers = (current, total) => {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
  if (current <= 3) return [1, 2, 3, 4, '…', total];
  if (current >= total - 2) return [1, '…', total-3, total-2, total-1, total];
  return [1, '…', current-1, current, current+1, '…', total];
};

// ─── Leads Page ───────────────────────────────────────────────────────────────
const Leads = () => {
  const { user } = useAuth();

  // Data state
  const [leads,            setLeads]            = useState([]);
  const [total,            setTotal]            = useState(0);
  const [loading,          setLoading]          = useState(true);
  const [error,            setError]            = useState(null);
  const [users,            setUsers]            = useState([]);

  // Pagination / filters
  const [page,             setPage]             = useState(1);
  const [limit,            setLimit]            = useState(10);
  const [search,           setSearch]           = useState('');
  const [statusFilter,     setStatusFilter]     = useState('');
  const [assignedToFilter, setAssignedToFilter] = useState('');
  const debouncedSearch = useDebounce(search, 400);

  // Selection
  const [selectedRows,     setSelectedRows]     = useState(new Set());
  const [bulkAssignTo,     setBulkAssignTo]     = useState('');

  // Modals / detail
  const [selectedLead,  setSelectedLead]  = useState(null);
  const [showDetail,    setShowDetail]    = useState(false);
  const [showAddModal,  setShowAddModal]  = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [deleteId,      setDeleteId]      = useState(null);
  const [showConfirm,   setShowConfirm]   = useState(false);
  const [deleting,      setDeleting]      = useState(false);
  const [submitting,    setSubmitting]    = useState(false);

  // Forms
  const [addForm,  setAddForm]  = useState(BLANK);
  const [editForm, setEditForm] = useState(BLANK);

  // ── Fetch users ────────────────────────────────────────────────────────
  const fetchUsers = useCallback(async () => {
    try {
      const r = await api.get('/users');
      setUsers(r.data.users || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // ── Fetch leads ────────────────────────────────────────────────────────
  const fetchLeads = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page, limit,
        ...(debouncedSearch   && { search: debouncedSearch }),
        ...(statusFilter      && { status: statusFilter }),
        ...(assignedToFilter  && { assignedTo: assignedToFilter }),
      });
      const res = await api.get(`/leads?${params}`);
      setLeads(res.data.leads || []);
      setTotal(res.data.total || 0);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load leads');
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }, [page, limit, debouncedSearch, statusFilter, assignedToFilter]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  // Reset page on filter change
  useEffect(() => { setPage(1); }, [debouncedSearch, statusFilter, assignedToFilter, limit]);

  // ── TanStack Table columns ─────────────────────────────────────────────
  const columns = useMemo(() => [
    {
      id: 'select',
      header: () => (
        <input type="checkbox" className="rounded border-gray-300 accent-indigo-600"
          checked={selectedRows.size === leads.length && leads.length > 0}
          onChange={(e) => {
            if (e.target.checked) setSelectedRows(new Set(leads.map((l) => l._id)));
            else setSelectedRows(new Set());
          }} />
      ),
      cell: ({ row }) => (
        <input type="checkbox" className="rounded border-gray-300 accent-indigo-600"
          checked={selectedRows.has(row.original._id)}
          onChange={(e) => {
            const s = new Set(selectedRows);
            e.target.checked ? s.add(row.original._id) : s.delete(row.original._id);
            setSelectedRows(s);
          }} />
      ),
    },
    {
      id: 'lead',
      header: 'Lead',
      cell: ({ row }) => (
        <div>
          <p className="font-semibold text-gray-800 truncate max-w-[180px]">{row.original.title}</p>
          <p className="text-xs text-gray-500 truncate max-w-[180px]">{row.original.company}</p>
        </div>
      ),
    },
    {
      id: 'contact',
      header: 'Contact',
      cell: ({ row }) => (
        <div>
          <p className="text-gray-700">{row.original.contactName || '—'}</p>
          <p className="text-xs text-gray-400">{row.original.phone || ''}</p>
        </div>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ getValue }) => <StatusBadge status={getValue()} />,
    },
    {
      accessorKey: 'priority',
      header: 'Priority',
      cell: ({ getValue }) => <PriorityBadge priority={getValue()} />,
    },
    {
      accessorKey: 'value',
      header: 'Value',
      cell: ({ getValue }) => (
        <span className="font-semibold text-green-600">{formatCurrency(getValue())}</span>
      ),
    },
    {
      id: 'assigned',
      header: 'Assigned To',
      cell: ({ row }) => row.original.assignedTo ? (
        <div className="flex items-center gap-2">
          <Avatar name={row.original.assignedTo.name || ''} size="sm" />
          <span className="text-sm">{row.original.assignedTo.name}</span>
        </div>
      ) : <span className="text-gray-400 text-xs">Unassigned</span>,
    },
    {
      accessorKey: 'createdAt',
      header: 'Created',
      cell: ({ getValue }) => {
        try { return format(new Date(getValue()), 'dd MMM yyyy'); } catch { return '—'; }
      },
    },
    {
      id: 'actions',
      header: '',
      cell: ({ row }) => (
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <button
            className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
            onClick={() => {
              const l = row.original;
              setEditForm({
                title: l.title, company: l.company, contactName: l.contactName||'',
                phone: l.phone||'', email: l.email||'', status: l.status,
                value: l.value||'', priority: l.priority, source: l.source||'other',
                assignedTo: l.assignedTo?._id||'',
                expectedCloseDate: l.expectedCloseDate
                  ? l.expectedCloseDate.slice(0,10) : '',
              });
              setSelectedLead(l);
              setShowEditModal(true);
            }}
          >
            <Pencil size={14} />
          </button>
          {user?.role === 'admin' && (
            <button
              className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              onClick={() => { setDeleteId(row.original._id); setShowConfirm(true); }}
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
      ),
    },
  ], [leads, selectedRows, user]);

  const table = useReactTable({
    data: leads,
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    pageCount: Math.ceil(total / limit),
    state: { pagination: { pageIndex: page - 1, pageSize: limit } },
  });

  // ── Handlers ───────────────────────────────────────────────────────────
  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post('/leads', { ...addForm, value: Number(addForm.value)||0 });
      setLeads((prev) => [res.data.lead, ...prev]);
      setTotal((t) => t + 1);
      setAddForm(BLANK);
      setShowAddModal(false);
      toast.success('Lead created!');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to create lead'); }
    finally { setSubmitting(false); }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.put(`/leads/${selectedLead._id}`,
        { ...editForm, value: Number(editForm.value)||0 });
      setLeads((prev) => prev.map((l) => l._id === selectedLead._id ? res.data.lead : l));
      setShowEditModal(false);
      toast.success('Lead updated!');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to update lead'); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/leads/${deleteId}`);
      setLeads((prev) => prev.filter((l) => l._id !== deleteId));
      setTotal((t) => t - 1);
      setShowConfirm(false);
      toast.success('Lead deleted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setDeleting(false);
    }
  };

  const handleBulkAssign = async () => {
    if (!bulkAssignTo || !selectedRows.size) return;
    try {
      await api.patch('/leads/bulk-assign', { ids: [...selectedRows], assignedTo: bulkAssignTo });
      setSelectedRows(new Set());
      setBulkAssignTo('');
      // Refresh
      setPage((p) => p);
      toast.success(`${selectedRows.size} leads reassigned`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    }
  };

  const handleNoteAdded = (updatedLead) => {
    setSelectedLead(updatedLead);
    setLeads((prev) => prev.map((l) => l._id === updatedLead._id ? updatedLead : l));
  };

  const totalPages = Math.ceil(total / limit);

  // ── Render ─────────────────────────────────────────────────────────────
  return (
    <div>
      {/* Toolbar */}
      <div className="card mb-4 flex flex-wrap gap-3 items-center">
        {/* Search */}
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="input pl-9 w-64" placeholder="Search leads…"
            value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>

        {/* Status filter */}
        <select className="input w-40" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All Statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s.charAt(0).toUpperCase()+s.slice(1)}</option>)}
        </select>

        {/* Assigned-to filter */}
        <select className="input w-40" value={assignedToFilter} onChange={(e) => setAssignedToFilter(e.target.value)}>
          <option value="">All Members</option>
          {users.map((u) => <option key={u._id} value={u._id}>{u.name}</option>)}
        </select>

        {/* Right side */}
        <div className="ml-auto flex items-center gap-3">
          <span className="text-sm text-gray-500">{total} leads</span>
          <button className="btn-secondary flex items-center gap-2"
            onClick={() => exportCSV(leads.map((l) => ({
              Title: l.title, Company: l.company, Contact: l.contactName,
              Status: l.status, Priority: l.priority, Value: l.value,
            })), 'leads-export')}>
            <Download size={14}/> Export
          </button>
          <button className="btn-primary flex items-center gap-2" onClick={() => setShowAddModal(true)}>
            <Plus size={14}/> Add Lead
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl overflow-hidden border border-gray-100 shadow-sm">
        {error ? (
          <div className="bg-red-50 border border-red-200 text-red-800 rounded-xl p-4 flex items-center justify-between m-4">
            <div className="flex items-center gap-2">
              <span className="font-medium">Error:</span>
              <span>{error}</span>
            </div>
            <button
              onClick={fetchLeads}
              className="btn-secondary text-xs py-1 px-3 border-red-300 hover:bg-red-100 text-red-800 font-medium"
            >
              Retry
            </button>
          </div>
        ) : loading ? (
          <div className="p-4"><SkeletonTable /></div>
        ) : leads.length === 0 ? (
          <EmptyState icon={Users} title="No leads found"
            subtitle="Try adjusting your filters or add a new lead."
            actionLabel="Add Lead" onAction={() => setShowAddModal(true)} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                {table.getHeaderGroups().map((hg) => (
                  <tr key={hg.id} className="bg-gray-50 border-b border-gray-100">
                    {hg.headers.map((header) => (
                      <th key={header.id} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide whitespace-nowrap">
                        {flexRender(header.column.columnDef.header, header.getContext())}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody>
                {table.getRowModel().rows.map((row) => (
                  <tr key={row.id} className="table-row"
                    onClick={() => { setSelectedLead(row.original); setShowDetail(true); }}>
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="px-4 py-3 text-sm">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {!loading && leads.length > 0 && (
        <div className="mt-4 flex items-center justify-between flex-wrap gap-3">
          <span className="text-sm text-gray-500">
            Showing {(page-1)*limit+1}–{Math.min(page*limit,total)} of {total}
          </span>
          <div className="flex items-center gap-1">
            <button onClick={() => setPage((p) => Math.max(1,p-1))} disabled={page===1}
              className="btn-secondary px-2 py-1.5 disabled:opacity-40">
              <ChevronLeft size={16}/>
            </button>
            {pageNumbers(page, totalPages).map((n, i) => (
              <button key={i}
                onClick={() => typeof n==='number' && setPage(n)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  n===page ? 'bg-indigo-600 text-white' :
                  n==='…'  ? 'text-gray-400 cursor-default' :
                  'text-gray-600 hover:bg-gray-100'}`}>
                {n}
              </button>
            ))}
            <button onClick={() => setPage((p) => Math.min(totalPages,p+1))} disabled={page===totalPages}
              className="btn-secondary px-2 py-1.5 disabled:opacity-40">
              <ChevronRight size={16}/>
            </button>
          </div>
          <select className="input w-24 text-sm" value={limit}
            onChange={(e) => setLimit(Number(e.target.value))}>
            {[10,25,50].map((n) => <option key={n} value={n}>{n} / page</option>)}
          </select>
        </div>
      )}

      {/* Bulk action bar */}
      {selectedRows.size > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-indigo-600 text-white
                        rounded-2xl px-6 py-3 shadow-xl flex items-center gap-4 z-40">
          <span className="text-sm font-medium">{selectedRows.size} selected</span>
          <select className="bg-indigo-500 text-white rounded-lg px-3 py-1.5 text-sm border-none focus:outline-none focus:ring-2 focus:ring-indigo-300"
            value={bulkAssignTo} onChange={(e) => setBulkAssignTo(e.target.value)}>
            <option value="">Assign to…</option>
            {users.map((u) => <option key={u._id} value={u._id}>{u.name}</option>)}
          </select>
          <button onClick={handleBulkAssign} disabled={!bulkAssignTo}
            className="bg-white text-indigo-600 font-medium text-sm px-3 py-1.5 rounded-lg disabled:opacity-50">
            Apply
          </button>
          <button onClick={() => setSelectedRows(new Set())} className="text-indigo-200 hover:text-white">
            <X size={18}/>
          </button>
        </div>
      )}

      {/* Add Modal */}
      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Add New Lead" size="lg">
        <LeadForm form={addForm} setForm={setAddForm} users={users}
          onSubmit={handleAddSubmit} onCancel={() => setShowAddModal(false)}
          submitting={submitting} isEdit={false} />
      </Modal>

      {/* Edit Modal */}
      <Modal isOpen={showEditModal} onClose={() => setShowEditModal(false)} title="Edit Lead" size="lg">
        <LeadForm form={editForm} setForm={setEditForm} users={users}
          onSubmit={handleEditSubmit} onCancel={() => setShowEditModal(false)}
          submitting={submitting} isEdit={true} />
      </Modal>

      {/* Delete Confirm */}
      <ConfirmDialog isOpen={showConfirm} onClose={() => setShowConfirm(false)}
        onConfirm={handleDelete} isLoading={deleting}
        title="Delete Lead?" message="This lead and all its notes will be permanently removed." />

      {/* Detail Panel */}
      <LeadDetailPanel lead={selectedLead} show={showDetail}
        onClose={() => setShowDetail(false)} onNoteAdded={handleNoteAdded} />
    </div>
  );
};

export default Leads;
