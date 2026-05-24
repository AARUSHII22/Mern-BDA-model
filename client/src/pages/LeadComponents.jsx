import { useState, useEffect } from 'react';
import {
  useReactTable, getCoreRowModel, flexRender,
} from '@tanstack/react-table';
import { format } from 'date-fns';
import { Pencil, Trash2, Search, Users, X, Loader2,
         Phone, Mail, User, Calendar, Tag, Building2,
         FileText, Clock, Plus, Download, ChevronLeft, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';

import api                                from '../api/axios';
import { useAuth }                        from '../context/AuthContext';
import formatCurrency, { formatCurrencyShort } from '../utils/formatCurrency';
import timeAgo                            from '../utils/timeAgo';
import exportCSV                          from '../utils/exportCSV';
import useDebounce                        from '../hooks/useDebounce';
import StatusBadge                        from '../components/StatusBadge';
import PriorityBadge                      from '../components/PriorityBadge';
import Avatar                             from '../components/Avatar';
import Modal                              from '../components/Modal';
import ConfirmDialog                      from '../components/ConfirmDialog';
import EmptyState                         from '../components/EmptyState';
import { SkeletonTable }                  from '../components/Skeleton';

// ─── Constants ──────────────────────────────────────────────────────────────
const STATUSES   = ['new','contacted','qualified','proposal','won','lost'];
const PRIORITIES = ['low','medium','high'];
const SOURCES    = ['cold-call','referral','website','email','other'];

const BLANK_FORM = {
  title:'', company:'', contactName:'', phone:'', email:'',
  status:'new', value:'', priority:'medium', source:'other',
  assignedTo:'', expectedCloseDate:'',
};

// ─── Lead Form (shared by Add + Edit) ───────────────────────────────────────
export const LeadForm = ({ form, setForm, users, onSubmit, onCancel, submitting, isEdit }) => {
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className="block text-xs font-medium text-gray-600 mb-1">Lead Title *</label>
          <input className="input" required placeholder="e.g. Tata Motors – CNC Machines"
            value={form.title} onChange={set('title')} />
        </div>
        <div className="col-span-2">
          <label className="block text-xs font-medium text-gray-600 mb-1">Company *</label>
          <input className="input" required placeholder="Company name"
            value={form.company} onChange={set('company')} />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Contact Name</label>
          <input className="input" placeholder="Full name"
            value={form.contactName} onChange={set('contactName')} />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Phone</label>
          <input className="input" placeholder="+91 98765 43210"
            value={form.phone} onChange={set('phone')} />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Email</label>
          <input className="input" type="email" placeholder="contact@company.com"
            value={form.email} onChange={set('email')} />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Value (₹)</label>
          <input className="input" type="number" min="0" placeholder="500000"
            value={form.value} onChange={set('value')} />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
          <select className="input" value={form.status} onChange={set('status')}>
            {STATUSES.map((s) => <option key={s} value={s}>{s.charAt(0).toUpperCase()+s.slice(1)}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Priority</label>
          <select className="input" value={form.priority} onChange={set('priority')}>
            {PRIORITIES.map((p) => <option key={p} value={p}>{p.charAt(0).toUpperCase()+p.slice(1)}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Source</label>
          <select className="input" value={form.source} onChange={set('source')}>
            {SOURCES.map((s) => <option key={s} value={s}>{s.charAt(0).toUpperCase()+s.slice(1)}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Assign To</label>
          <select className="input" value={form.assignedTo} onChange={set('assignedTo')}>
            <option value="">Unassigned</option>
            {users.map((u) => <option key={u._id} value={u._id}>{u.name}</option>)}
          </select>
        </div>
        <div className="col-span-2">
          <label className="block text-xs font-medium text-gray-600 mb-1">Expected Close Date</label>
          <input className="input" type="date" value={form.expectedCloseDate} onChange={set('expectedCloseDate')} />
        </div>
      </div>
      <div className="flex gap-3 pt-2">
        <button type="button" className="btn-secondary flex-1" onClick={onCancel} disabled={submitting}>Cancel</button>
        <button type="submit" className="btn-primary flex-1 flex items-center justify-center gap-2" disabled={submitting}>
          {submitting && <Loader2 size={14} className="animate-spin" />}
          {isEdit ? 'Save Changes' : 'Create Lead'}
        </button>
      </div>
    </form>
  );
};

// ─── Lead Detail Panel ───────────────────────────────────────────────────────
export const LeadDetailPanel = ({ lead, show, onClose, onNoteAdded }) => {
  const [noteText,   setNoteText]   = useState('');
  const [addingNote, setAddingNote] = useState(false);

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    setAddingNote(true);
    try {
      const res = await api.post(`/leads/${lead._id}/notes`, { text: noteText });
      onNoteAdded && onNoteAdded(res.data.lead);
      setNoteText('');
      toast.success('Note added');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setAddingNote(false);
    }
  };

  const INFO = lead ? [
    { Icon: Building2, label: 'Company',    value: lead.company     },
    { Icon: User,      label: 'Contact',    value: lead.contactName },
    { Icon: Phone,     label: 'Phone',      value: lead.phone       },
    { Icon: Mail,      label: 'Email',      value: lead.email       },
    { Icon: Tag,       label: 'Source',     value: lead.source      },
    { Icon: Calendar,  label: 'Close Date', value: lead.expectedCloseDate
        ? new Date(lead.expectedCloseDate).toLocaleDateString('en-IN') : null },
  ] : [];

  return (
    <>
      {show && <div className="fixed inset-0 bg-black/30 z-40 md:hidden" onClick={onClose} />}
      <div className={`fixed right-0 top-0 h-full w-96 bg-white shadow-2xl z-50 flex flex-col
                       transform transition-transform duration-300 ${show ? 'translate-x-0' : 'translate-x-full'}`}>
        {!lead ? null : (<>
          <div className="px-6 py-5 border-b border-gray-100 flex-shrink-0">
            <div className="flex justify-between items-start gap-2 mb-2">
              <h3 className="font-semibold text-gray-800 text-base flex-1 min-w-0 truncate">{lead.title}</h3>
              <button onClick={onClose} className="text-gray-400 hover:text-gray-600 flex-shrink-0"><X size={18}/></button>
            </div>
            <div className="flex gap-2 flex-wrap">
              <StatusBadge status={lead.status}/><PriorityBadge priority={lead.priority}/>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
            <div className="bg-green-50 rounded-xl p-3 text-center">
              <p className="text-2xl font-bold text-green-600">{formatCurrency(lead.value)}</p>
              <p className="text-xs text-green-500 mt-0.5">Deal Value</p>
            </div>
            <div className="space-y-3">
              {INFO.map(({ Icon, label, value }) => value ? (
                <div key={label} className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
                    <Icon size={13} className="text-gray-500"/>
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-gray-400">{label}</p>
                    <p className="text-sm text-gray-700 font-medium truncate">{value}</p>
                  </div>
                </div>
              ) : null)}
              {lead.assignedTo && (
                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
                    <User size={13} className="text-gray-500"/>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Assigned To</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <Avatar name={lead.assignedTo.name||''} size="sm"/>
                      <p className="text-sm text-gray-700 font-medium">{lead.assignedTo.name}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <hr className="border-gray-100"/>
            <div>
              <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                <FileText size={14}/> Activity & Notes
              </h4>
              {!lead.notes?.length
                ? <p className="text-gray-400 text-sm text-center py-3">No notes yet</p>
                : <div className="space-y-3">
                    {lead.notes.map((note, i) => (
                      <div key={i} className="flex items-start gap-2">
                        <Avatar name={note.addedBy?.name||'U'} size="sm"/>
                        <div className="bg-gray-50 rounded-lg px-3 py-2 flex-1">
                          <p className="text-sm text-gray-700">{note.text}</p>
                          <p className="text-xs text-gray-400 mt-1">{timeAgo(note.addedAt)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
              }
            </div>
          </div>
          <form onSubmit={handleAddNote} className="px-6 py-4 border-t border-gray-100 flex-shrink-0">
            <textarea className="input resize-none" rows={2} placeholder="Add a note…"
              value={noteText} onChange={(e) => setNoteText(e.target.value)}/>
            <button type="submit" disabled={addingNote || !noteText.trim()}
              className="btn-primary w-full mt-2 flex items-center justify-center gap-2">
              {addingNote && <Loader2 size={14} className="animate-spin"/>}
              Add Note
            </button>
          </form>
        </>)}
      </div>
    </>
  );
};
