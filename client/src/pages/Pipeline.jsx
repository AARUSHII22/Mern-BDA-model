import { useState, useEffect, useCallback } from 'react';
import {
  DndContext, DragOverlay, closestCorners,
  PointerSensor, useSensor, useSensors,
} from '@dnd-kit/core';
import {
  SortableContext, useSortable, verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import toast from 'react-hot-toast';
import {
  Building2, Clock, X, Plus, Phone, Mail,
  User, Calendar, Tag, DollarSign, FileText, Loader2,
} from 'lucide-react';

import api                           from '../api/axios';
import formatCurrency, { formatCurrencyShort } from '../utils/formatCurrency';
import timeAgo                       from '../utils/timeAgo';
import StatusBadge                   from '../components/StatusBadge';
import PriorityBadge                 from '../components/PriorityBadge';
import Avatar                        from '../components/Avatar';
import Modal                         from '../components/Modal';
import EmptyState                    from '../components/EmptyState';
import { SkeletonKanbanCard }        from '../components/Skeleton';

// ─── Column config ──────────────────────────────────────────────────────────
const COLUMNS = [
  { id: 'new',       label: 'New',       color: 'blue',   headerBg: 'bg-blue-50',   headerText: 'text-blue-700',   dotColor: 'bg-blue-500'   },
  { id: 'contacted', label: 'Contacted', color: 'yellow', headerBg: 'bg-yellow-50', headerText: 'text-yellow-700', dotColor: 'bg-yellow-500' },
  { id: 'qualified', label: 'Qualified', color: 'purple', headerBg: 'bg-purple-50', headerText: 'text-purple-700', dotColor: 'bg-purple-500' },
  { id: 'proposal',  label: 'Proposal',  color: 'orange', headerBg: 'bg-orange-50', headerText: 'text-orange-700', dotColor: 'bg-orange-500' },
  { id: 'won',       label: 'Won',       color: 'green',  headerBg: 'bg-green-50',  headerText: 'text-green-700',  dotColor: 'bg-green-500'  },
  { id: 'lost',      label: 'Lost',      color: 'red',    headerBg: 'bg-red-50',    headerText: 'text-red-700',    dotColor: 'bg-red-500'    },
];

const EMPTY_GROUPED = () =>
  COLUMNS.reduce((acc, col) => ({ ...acc, [col.id]: [] }), {});

// ─── LeadCard (sortable) ────────────────────────────────────────────────────
const LeadCard = ({ lead, onCardClick, isDragOverlay = false }) => {
  const {
    attributes, listeners, setNodeRef,
    transform, transition, isDragging,
  } = useSortable({ id: lead._id });

  const style = {
    transform:  CSS.Transform.toString(transform),
    transition,
    opacity:    isDragging ? 0.4 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={isDragOverlay ? {} : style}
      {...attributes}
      {...listeners}
      onClick={() => !isDragging && onCardClick && onCardClick(lead)}
      className={`bg-white rounded-lg border border-gray-100 shadow-sm p-3 space-y-2
                  cursor-grab active:cursor-grabbing touch-none select-none
                  ${isDragOverlay ? 'rotate-2 shadow-2xl pointer-events-none' : 'hover:shadow-md transition-shadow'}`}
    >
      {/* Title */}
      <p className="text-sm font-semibold text-gray-800 truncate">{lead.title}</p>

      {/* Company */}
      <div className="flex items-center gap-1.5">
        <Building2 size={12} className="text-gray-400 flex-shrink-0" />
        <span className="text-xs text-gray-500 truncate">{lead.company}</span>
      </div>

      {/* Value */}
      <p className="text-sm font-bold text-green-600">{formatCurrency(lead.value)}</p>

      {/* Priority + Avatar */}
      <div className="flex justify-between items-center">
        <PriorityBadge priority={lead.priority} />
        {lead.assignedTo && (
          <Avatar name={lead.assignedTo.name || ''} size="sm" />
        )}
      </div>

      {/* Time */}
      <div className="flex items-center gap-1">
        <Clock size={11} className="text-gray-300 flex-shrink-0" />
        <span className="text-xs text-gray-400">{timeAgo(lead.updatedAt || lead.createdAt)}</span>
      </div>
    </div>
  );
};

// ─── KanbanColumn ───────────────────────────────────────────────────────────
const KanbanColumn = ({ column, leads, onAddClick, onCardClick }) => {
  const totalValue = leads.reduce((sum, l) => sum + (l.value || 0), 0);

  return (
    <div className="flex-shrink-0 w-72 flex flex-col">
      {/* Header */}
      <div className={`rounded-t-xl px-3 py-2.5 ${column.headerBg}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full flex-shrink-0 ${column.dotColor}`} />
            <span className={`font-medium text-sm ${column.headerText}`}>{column.label}</span>
            <span className={`text-xs font-semibold px-1.5 py-0.5 rounded-full bg-white/60 ${column.headerText}`}>
              {leads.length}
            </span>
          </div>
          {totalValue > 0 && (
            <span className={`text-xs font-medium ${column.headerText} opacity-70`}>
              {formatCurrencyShort(totalValue)}
            </span>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="rounded-b-xl bg-gray-50 p-2 space-y-2 overflow-y-auto flex-1"
           style={{ maxHeight: 'calc(100vh - 220px)' }}>
        <SortableContext
          id={column.id}
          items={leads.map((l) => l._id)}
          strategy={verticalListSortingStrategy}
        >
          {leads.length === 0 && (
            <div className="flex items-center justify-center h-16 text-gray-400 text-xs">
              Drop here
            </div>
          )}
          {leads.map((lead) => (
            <LeadCard
              key={lead._id}
              lead={lead}
              onCardClick={onCardClick}
            />
          ))}
        </SortableContext>

        {/* Add Lead shortcut for 'new' column */}
        {column.id === 'new' && (
          <button
            onClick={onAddClick}
            className="w-full py-2 rounded-lg text-sm text-gray-400 border-2 border-dashed border-gray-200
                       hover:bg-white hover:text-gray-600 hover:border-gray-300 transition-all"
          >
            + Add Lead
          </button>
        )}
      </div>
    </div>
  );
};

// ─── Lead Detail Panel ──────────────────────────────────────────────────────
const LeadDetailPanel = ({ lead, show, onClose, onNoteAdded }) => {
  const [noteText,     setNoteText]     = useState('');
  const [addingNote,   setAddingNote]   = useState(false);

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    setAddingNote(true);
    try {
      const res = await api.post(`/leads/${lead._id}/notes`, { text: noteText });
      onNoteAdded(res.data.lead);
      setNoteText('');
      toast.success('Note added');
    } catch {
      toast.error('Failed to add note');
    } finally {
      setAddingNote(false);
    }
  };

  const INFO_ROWS = lead ? [
    { Icon: Building2, label: 'Company',      value: lead.company      },
    { Icon: User,      label: 'Contact',      value: lead.contactName  },
    { Icon: Phone,     label: 'Phone',        value: lead.phone        },
    { Icon: Mail,      label: 'Email',        value: lead.email        },
    { Icon: Tag,       label: 'Source',       value: lead.source       },
    { Icon: Calendar,  label: 'Close Date',   value: lead.expectedCloseDate
        ? new Date(lead.expectedCloseDate).toLocaleDateString('en-IN')
        : null },
  ] : [];

  return (
    <>
      {/* Mobile backdrop */}
      {show && (
        <div
          className="fixed inset-0 bg-black/30 z-40 md:hidden"
          onClick={onClose}
        />
      )}

      {/* Panel */}
      <div
        className={`fixed right-0 top-0 h-full w-96 bg-white shadow-2xl z-50
                    transform transition-transform duration-300 flex flex-col
                    ${show ? 'translate-x-0' : 'translate-x-full'}`}
      >
        {!lead ? null : (
          <>
            {/* Header */}
            <div className="px-6 py-5 border-b border-gray-100 flex-shrink-0">
              <div className="flex justify-between items-start gap-2 mb-2">
                <h3 className="font-semibold text-gray-800 text-base leading-snug flex-1 min-w-0 truncate">
                  {lead.title}
                </h3>
                <button onClick={onClose} className="text-gray-400 hover:text-gray-600 flex-shrink-0 p-1">
                  <X size={18} />
                </button>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <StatusBadge status={lead.status} />
                <PriorityBadge priority={lead.priority} />
              </div>
            </div>

            {/* Scrollable body */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
              {/* Value */}
              <div className="bg-green-50 rounded-xl p-3 text-center">
                <p className="text-2xl font-bold text-green-600">{formatCurrency(lead.value)}</p>
                <p className="text-xs text-green-500 mt-0.5">Deal Value</p>
              </div>

              {/* Info rows */}
              <div className="space-y-3">
                {INFO_ROWS.map(({ Icon, label, value }) =>
                  value ? (
                    <div key={label} className="flex items-start gap-3">
                      <div className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
                        <Icon size={13} className="text-gray-500" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs text-gray-400">{label}</p>
                        <p className="text-sm text-gray-700 font-medium truncate">{value}</p>
                      </div>
                    </div>
                  ) : null
                )}

                {/* Assigned to */}
                {lead.assignedTo && (
                  <div className="flex items-start gap-3">
                    <div className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
                      <User size={13} className="text-gray-500" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-400">Assigned To</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <Avatar name={lead.assignedTo.name || ''} size="sm" />
                        <p className="text-sm text-gray-700 font-medium">{lead.assignedTo.name}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Divider */}
              <hr className="border-gray-100" />

              {/* Notes */}
              <div>
                <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                  <FileText size={14} />
                  Activity & Notes
                </h4>

                {lead.notes?.length === 0 ? (
                  <p className="text-gray-400 text-sm text-center py-3">No notes yet</p>
                ) : (
                  <div className="space-y-3">
                    {lead.notes?.map((note, idx) => (
                      <div key={idx} className="flex items-start gap-2">
                        <Avatar name={note.addedBy?.name || 'U'} size="sm" />
                        <div className="bg-gray-50 rounded-lg px-3 py-2 flex-1 min-w-0">
                          <p className="text-sm text-gray-700">{note.text}</p>
                          <p className="text-xs text-gray-400 mt-1">{timeAgo(note.addedAt)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Add note form */}
            <form onSubmit={handleAddNote} className="px-6 py-4 border-t border-gray-100 flex-shrink-0">
              <textarea
                className="input resize-none"
                rows={2}
                placeholder="Add a note…"
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
              />
              <button
                type="submit"
                disabled={addingNote || !noteText.trim()}
                className="btn-primary w-full mt-2 flex items-center justify-center gap-2"
              >
                {addingNote ? <Loader2 size={14} className="animate-spin" /> : null}
                Add Note
              </button>
            </form>
          </>
        )}
      </div>
    </>
  );
};

// ─── Add Lead Modal ──────────────────────────────────────────────────────────
const BLANK_FORM = {
  title: '', company: '', contactName: '', phone: '', email: '',
  status: 'new', value: '', priority: 'medium', source: 'other',
  assignedTo: '', expectedCloseDate: '',
};

const AddLeadModal = ({ isOpen, onClose, onCreated }) => {
  const [form,      setForm]      = useState(BLANK_FORM);
  const [users,     setUsers]     = useState([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const fetchUsers = async () => {
      try {
        const r = await api.get('/users');
        setUsers(r.data.users || []);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Something went wrong');
      }
    };
    fetchUsers();
  }, [isOpen]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = { ...form, value: Number(form.value) || 0 };
      const res = await api.post('/leads', payload);
      onCreated(res.data.lead);
      setForm(BLANK_FORM);
      onClose();
      toast.success('Lead created!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create lead');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add New Lead" size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          {/* Full width */}
          <div className="col-span-2">
            <label className="block text-xs font-medium text-gray-600 mb-1">Lead Title *</label>
            <input className="input" required placeholder="e.g. Tata Motors – CNC Machines" value={form.title} onChange={set('title')} />
          </div>
          <div className="col-span-2">
            <label className="block text-xs font-medium text-gray-600 mb-1">Company *</label>
            <input className="input" required placeholder="Company name" value={form.company} onChange={set('company')} />
          </div>

          {/* 2-col pairs */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Contact Name</label>
            <input className="input" placeholder="Full name" value={form.contactName} onChange={set('contactName')} />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Phone</label>
            <input className="input" placeholder="+91 98765 43210" value={form.phone} onChange={set('phone')} />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Email</label>
            <input className="input" type="email" placeholder="contact@company.com" value={form.email} onChange={set('email')} />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Value (₹)</label>
            <input className="input" type="number" min="0" placeholder="500000" value={form.value} onChange={set('value')} />
          </div>

          {/* 3-col selects */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
            <select className="input" value={form.status} onChange={set('status')}>
              {['new','contacted','qualified','proposal','won','lost'].map((s) => (
                <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Priority</label>
            <select className="input" value={form.priority} onChange={set('priority')}>
              {['low','medium','high'].map((p) => (
                <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Source</label>
            <select className="input" value={form.source} onChange={set('source')}>
              {['cold-call','referral','website','email','other'].map((s) => (
                <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
              ))}
            </select>
          </div>

          {/* Assign + Date */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Assign To</label>
            <select className="input" value={form.assignedTo} onChange={set('assignedTo')}>
              <option value="">Unassigned</option>
              {users.map((u) => (
                <option key={u._id} value={u._id}>{u.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Expected Close Date</label>
            <input className="input" type="date" value={form.expectedCloseDate} onChange={set('expectedCloseDate')} />
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <button type="button" className="btn-secondary flex-1" onClick={onClose} disabled={submitting}>
            Cancel
          </button>
          <button type="submit" className="btn-primary flex-1 flex items-center justify-center gap-2" disabled={submitting}>
            {submitting && <Loader2 size={14} className="animate-spin" />}
            Create Lead
          </button>
        </div>
      </form>
    </Modal>
  );
};

// ─── Pipeline Page ───────────────────────────────────────────────────────────
const Pipeline = () => {
  const [grouped,      setGrouped]      = useState(EMPTY_GROUPED());
  const [loading,      setLoading]      = useState(true);
  const [activeId,     setActiveId]     = useState(null);
  const [selectedLead, setSelectedLead] = useState(null);
  const [showDetail,   setShowDetail]   = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [error,        setError]        = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res  = await api.get('/leads?limit=200');
      const leads = res.data.leads || [];
      const grp   = EMPTY_GROUPED();
      leads.forEach((l) => {
        if (grp[l.status]) grp[l.status].push(l);
        else grp['new'].push(l);
      });
      setGrouped(grp);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load leads');
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchLeads(); }, [fetchLeads]);

  // ── Find which column owns a given id (lead _id or column id) ────────
  const findContainer = (id) => {
    if (id in grouped) return id;
    return Object.keys(grouped).find((key) =>
      grouped[key].some((l) => l._id === id)
    );
  };

  // ── Active lead for DragOverlay ───────────────────────────────────────
  const activeLead = activeId
    ? Object.values(grouped).flat().find((l) => l._id === activeId)
    : null;

  // ── Total across all columns ─────────────────────────────────────────
  const totalLeads = Object.values(grouped).reduce((s, arr) => s + arr.length, 0);

  const handleDragStart = ({ active }) => setActiveId(active.id);

  const handleDragEnd = async ({ active, over }) => {
    setActiveId(null);
    if (!over) return;

    const sourceCol = findContainer(active.id);
    const destCol   = findContainer(over.id);

    if (!sourceCol || !destCol || sourceCol === destCol) return;

    // Optimistic update
    const prevGrouped = { ...grouped };
    const lead        = grouped[sourceCol].find((l) => l._id === active.id);

    setGrouped((prev) => {
      const newGrouped = { ...prev };
      newGrouped[sourceCol] = prev[sourceCol].filter((l) => l._id !== active.id);
      newGrouped[destCol]   = [...prev[destCol], { ...lead, status: destCol }];
      return newGrouped;
    });

    try {
      await api.patch(`/leads/${active.id}/status`, { status: destCol });
      toast.success(`Moved to ${destCol}`);
    } catch (err) {
      // Revert
      setGrouped(prevGrouped);
      toast.error(err.response?.data?.message || 'Something went wrong');
    }
  };

  const handleCardClick = (lead) => {
    setSelectedLead(lead);
    setShowDetail(true);
  };

  const handleNoteAdded = (updatedLead) => {
    setSelectedLead(updatedLead);
    setGrouped((prev) => {
      const newGrouped = { ...prev };
      const col = updatedLead.status;
      newGrouped[col] = prev[col].map((l) =>
        l._id === updatedLead._id ? updatedLead : l
      );
      return newGrouped;
    });
  };

  const handleLeadCreated = (newLead) => {
    setGrouped((prev) => ({
      ...prev,
      [newLead.status || 'new']: [newLead, ...(prev[newLead.status || 'new'] || [])],
    }));
  };

  // ── Loading ───────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="flex gap-4 overflow-x-auto pb-6">
        {COLUMNS.map((col) => (
          <div key={col.id} className="flex-shrink-0 w-72 space-y-2">
            <div className={`${col.headerBg} rounded-t-xl px-3 py-2.5 h-10`} />
            <div className="bg-gray-50 rounded-b-xl p-2 space-y-2">
              {[1, 2].map((i) => <SkeletonKanbanCard key={i} />)}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-800 rounded-xl m-4 p-4 flex items-center justify-between">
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
    );
  }

  if (totalLeads === 0) {
    return (
      <div className="space-y-4">
        <EmptyState
          icon={Building2}
          title="No leads in pipeline"
          subtitle="Get started by creating your first lead."
          actionLabel="Add Lead"
          onAction={() => setShowAddModal(true)}
        />
        <AddLeadModal
          isOpen={showAddModal}
          onClose={() => setShowAddModal(false)}
          onCreated={handleLeadCreated}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col" style={{ height: 'calc(100vh - 64px)' }}>
      {/* Top bar */}
      <div className="flex justify-between items-center mb-4 flex-shrink-0">
        <div>
          <h2 className="text-base font-semibold text-gray-800">
            Pipeline
            <span className="ml-2 text-sm font-normal text-gray-400">
              {totalLeads} leads
            </span>
          </h2>
        </div>
        <button
          className="btn-primary flex items-center gap-2"
          onClick={() => setShowAddModal(true)}
        >
          <Plus size={16} />
          Add Lead
        </button>
      </div>

      {/* Board */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-4 overflow-x-auto pb-6 flex-1">
          {COLUMNS.map((col) => (
            <KanbanColumn
              key={col.id}
              column={col}
              leads={grouped[col.id] || []}
              onAddClick={() => setShowAddModal(true)}
              onCardClick={handleCardClick}
            />
          ))}
        </div>

        {/* Drag overlay */}
        <DragOverlay>
          {activeLead && (
            <LeadCard lead={activeLead} isDragOverlay />
          )}
        </DragOverlay>
      </DndContext>

      {/* Lead detail panel */}
      <LeadDetailPanel
        lead={selectedLead}
        show={showDetail}
        onClose={() => setShowDetail(false)}
        onNoteAdded={handleNoteAdded}
      />

      {/* Add lead modal */}
      <AddLeadModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onCreated={handleLeadCreated}
      />
    </div>
  );
};

export default Pipeline;
