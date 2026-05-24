import { useState, useEffect, useMemo, useCallback } from 'react';
import { Pencil, Search, UserPlus, Users } from 'lucide-react';
import toast from 'react-hot-toast';

import api                     from '../api/axios';
import { formatCurrencyShort } from '../utils/formatCurrency';
import Avatar                  from '../components/Avatar';
import Modal                   from '../components/Modal';
import ConfirmDialog           from '../components/ConfirmDialog';
import { SkeletonCard }        from '../components/Skeleton';
import EmptyState              from '../components/EmptyState';

// ─── Constants ────────────────────────────────────────────────────────────────
const ROLES = ['admin', 'manager', 'bda'];

const ROLE_COLORS = {
  admin:   'bg-red-100 text-red-700',
  manager: 'bg-purple-100 text-purple-700',
  bda:     'bg-blue-100 text-blue-700',
};

const BLANK_FORM = { name: '', email: '', password: '', role: 'bda', team: '' };

// ─── Toggle Switch ────────────────────────────────────────────────────────────
const Toggle = ({ checked, onChange, disabled }) => (
  <label className="relative inline-flex items-center cursor-pointer">
    <input
      type="checkbox"
      className="sr-only peer"
      checked={checked}
      onChange={onChange}
      disabled={disabled}
    />
    <span className={`w-10 h-5 rounded-full transition-colors duration-200
      ${checked ? 'bg-indigo-600' : 'bg-gray-200'}
      peer-disabled:opacity-50`}>
      <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow
        transition-transform duration-200 ${checked ? 'translate-x-5' : 'translate-x-0'}`} />
    </span>
  </label>
);

// ─── User Card ────────────────────────────────────────────────────────────────
const UserCard = ({ user, onEdit, onToggleActive }) => {
  const [toggling, setToggling] = useState(false);

  const handleToggle = async () => {
    setToggling(true);
    await onToggleActive(user);
    setToggling(false);
  };

  return (
    <div className={`bg-white rounded-2xl border border-gray-100 shadow-sm p-5 relative
                     flex flex-col transition-all ${!user.isActive ? 'opacity-60 grayscale' : ''}`}>
      {/* Inactive badge */}
      {!user.isActive && (
        <span className="absolute top-3 right-3 badge bg-red-100 text-red-600">
          Inactive
        </span>
      )}

      {/* Avatar + identity */}
      <div className="flex flex-col items-center">
        <Avatar name={user.name || ''} size="lg" />
        <h3 className="text-lg font-semibold text-gray-800 mt-3 text-center leading-tight">
          {user.name}
        </h3>
        <p className="text-sm text-gray-500 text-center mt-0.5 truncate w-full px-2">
          {user.email}
        </p>

        {/* Role + team */}
        <div className="flex flex-col items-center gap-1 mt-2">
          <span className={`badge ${ROLE_COLORS[user.role] || 'bg-gray-100 text-gray-600'} capitalize`}>
            {user.role}
          </span>
          {user.team && (
            <span className="text-xs text-gray-400">{user.team}</span>
          )}
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 text-center border-t border-gray-100 mt-4 pt-4 gap-2 flex-1">
        <div>
          <p className="font-bold text-gray-800">{user.leadCount || 0}</p>
          <p className="text-xs text-gray-400 mt-0.5">Leads</p>
        </div>
        <div>
          <p className="font-bold text-gray-800">{user.wonCount || 0}</p>
          <p className="text-xs text-gray-400 mt-0.5">Won</p>
        </div>
        <div>
          <p className="font-bold text-gray-800">{formatCurrencyShort(user.revenue || 0)}</p>
          <p className="text-xs text-gray-400 mt-0.5">Revenue</p>
        </div>
      </div>

      {/* Actions row */}
      <div className="flex justify-between items-center mt-4 border-t border-gray-100 pt-4">
        {/* Active toggle */}
        <div className="flex items-center gap-2">
          <Toggle checked={!!user.isActive} onChange={handleToggle} disabled={toggling} />
          <span className="text-xs text-gray-500">{user.isActive ? 'Active' : 'Inactive'}</span>
        </div>

        {/* Edit button */}
        <button
          onClick={() => onEdit(user)}
          className="btn-secondary flex items-center gap-1.5 text-xs px-3 py-1.5"
        >
          <Pencil size={12} />
          Edit
        </button>
      </div>
    </div>
  );
};

// ─── Member Modal ─────────────────────────────────────────────────────────────
const MemberModal = ({ isOpen, onClose, editUser, onSuccess }) => {
  const [form,       setForm]       = useState(BLANK_FORM);
  const [errors,     setErrors]     = useState({});
  const [submitting, setSubmitting] = useState(false);

  const isEdit = !!editUser;

  // Prefill form when editUser changes
  useEffect(() => {
    if (editUser) {
      setForm({
        name:     editUser.name  || '',
        email:    editUser.email || '',
        password: '',
        role:     editUser.role  || 'bda',
        team:     editUser.team  || '',
      });
    } else {
      setForm(BLANK_FORM);
    }
    setErrors({});
  }, [editUser, isOpen]);

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((er) => ({ ...er, [k]: '' }));
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim())  errs.name  = 'Name is required';
    if (!form.email.trim()) errs.email = 'Email is required';
    if (!isEdit && !form.password.trim()) errs.password = 'Password is required';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setSubmitting(true);
    try {
      const payload = { name: form.name, email: form.email, role: form.role, team: form.team };
      if (!isEdit || form.password.trim()) payload.password = form.password;

      if (isEdit) {
        await api.put(`/users/${editUser._id}`, payload);
        toast.success('Member updated!');
      } else {
        await api.post('/users', { ...payload, password: form.password });
        toast.success('Member added!');
      }

      onSuccess();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save member');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Member' : 'Add Member'} size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Name */}
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Full Name *</label>
          <input className={`input ${errors.name ? 'border-red-400 focus:ring-red-400' : ''}`}
            placeholder="Ravi Kumar" value={form.name} onChange={set('name')} />
          {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
        </div>

        {/* Email */}
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Email *</label>
          <input className={`input ${errors.email ? 'border-red-400 focus:ring-red-400' : ''}`}
            type="email" placeholder="ravi@company.com"
            value={form.email} onChange={set('email')} />
          {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
        </div>

        {/* Password */}
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            Password {isEdit && <span className="font-normal text-gray-400">(optional)</span>}
            {!isEdit && ' *'}
          </label>
          <input
            className={`input ${errors.password ? 'border-red-400 focus:ring-red-400' : ''}`}
            type="password"
            placeholder={isEdit ? 'Leave blank to keep current password' : 'Min 6 characters'}
            value={form.password}
            onChange={set('password')}
          />
          {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
          {isEdit && !errors.password && (
            <p className="text-gray-400 text-xs mt-1">Leave blank to keep current password</p>
          )}
        </div>

        {/* Role + Team */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Role</label>
            <select className="input" value={form.role} onChange={set('role')}>
              {ROLES.map((r) => (
                <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Team</label>
            <input className="input" placeholder="e.g. North India"
              value={form.team} onChange={set('team')} />
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-3 pt-2">
          <button type="button" className="btn-secondary flex-1"
            onClick={onClose} disabled={submitting}>
            Cancel
          </button>
          <button type="submit" className="btn-primary flex-1 flex items-center justify-center gap-2"
            disabled={submitting}>
            {submitting && (
              <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
            )}
            {isEdit ? 'Save Changes' : 'Add Member'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

// ─── Team Page ────────────────────────────────────────────────────────────────
const Team = () => {
  const [users,       setUsers]       = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [searchTerm,  setSearchTerm]  = useState('');
  const [roleFilter,  setRoleFilter]  = useState('');
  const [showModal,   setShowModal]   = useState(false);
  const [editUser,    setEditUser]    = useState(null);
  const [deleteId,    setDeleteId]    = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [deleting,    setDeleting]    = useState(false);
  const [error,       setError]       = useState(null);

  // ── Fetch users ──────────────────────────────────────────────────────
  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/users');
      setUsers(res.data.users || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load team members');
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  // ── Filtered list ────────────────────────────────────────────────────
  const filteredUsers = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return users.filter((u) => {
      const matchSearch = !q ||
        u.name?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q);
      const matchRole = !roleFilter || u.role === roleFilter;
      return matchSearch && matchRole;
    });
  }, [users, searchTerm, roleFilter]);

  // ── Toggle active (soft delete = isActive false) ─────────────────────
  const handleToggleActive = async (user) => {
    try {
      if (user.isActive) {
        // Soft-delete (deactivate)
        await api.delete(`/users/${user._id}`);
        setUsers((prev) => prev.map((u) =>
          u._id === user._id ? { ...u, isActive: false } : u
        ));
        toast.success(`${user.name} deactivated`);
      } else {
        // Reactivate via PUT
        await api.put(`/users/${user._id}`, { isActive: true });
        setUsers((prev) => prev.map((u) =>
          u._id === user._id ? { ...u, isActive: true } : u
        ));
        toast.success(`${user.name} reactivated`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    }
  };

  const handleEdit = (user) => {
    setEditUser(user);
    setShowModal(true);
  };

  const handleAddNew = () => {
    setEditUser(null);
    setShowModal(true);
  };

  const handleModalClose = () => {
    setShowModal(false);
    setEditUser(null);
  };

  const roleCount = (role) => users.filter((u) => u.role === role && u.isActive).length;

  return (
    <div>
      {/* ── Stats strip ─────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Members', value: users.filter((u) => u.isActive).length },
          { label: 'Admins',        value: roleCount('admin'),   color: 'text-red-600'    },
          { label: 'Managers',      value: roleCount('manager'), color: 'text-purple-600' },
          { label: 'BDAs',          value: roleCount('bda'),     color: 'text-blue-600'   },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 text-center">
            <p className={`text-2xl font-bold ${color || 'text-gray-900'}`}>{value}</p>
            <p className="text-sm text-gray-500 mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* ── Toolbar ─────────────────────────────────────────────────── */}
      <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
        <div className="flex items-center gap-3">
          <h2 className="text-base font-semibold text-gray-800">Team Members</h2>
          <span className="badge bg-gray-100 text-gray-600">{filteredUsers.length}</span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Search */}
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              className="input pl-9 w-48"
              placeholder="Search members…"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Role filter */}
          <select className="input w-36" value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}>
            <option value="">All Roles</option>
            {ROLES.map((r) => (
              <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>
            ))}
          </select>

          {/* Add button */}
          <button className="btn-primary flex items-center gap-2" onClick={handleAddNew}>
            <UserPlus size={15} />
            Add Member
          </button>
        </div>
      </div>

      {/* ── User cards grid ──────────────────────────────────────────── */}
      {error ? (
        <div className="bg-red-50 border border-red-200 text-red-800 rounded-xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-medium">Error:</span>
            <span>{error}</span>
          </div>
          <button
            onClick={fetchUsers}
            className="btn-secondary text-xs py-1 px-3 border-red-300 hover:bg-red-100 text-red-800 font-medium"
          >
            Retry
          </button>
        </div>
      ) : loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : filteredUsers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No members found"
          subtitle={searchTerm || roleFilter
            ? 'Try adjusting your search or filter.'
            : 'Add your first team member to get started.'}
          actionLabel="Add Member"
          onAction={handleAddNew}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredUsers.map((user) => (
            <UserCard
              key={user._id}
              user={user}
              onEdit={handleEdit}
              onToggleActive={handleToggleActive}
            />
          ))}
        </div>
      )}

      {/* ── Member Modal ─────────────────────────────────────────────── */}
      <MemberModal
        isOpen={showModal}
        onClose={handleModalClose}
        editUser={editUser}
        onSuccess={fetchUsers}
      />

      {/* ── Confirm deactivate (kept for future use) ──────────────────── */}
      <ConfirmDialog
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={async () => {
          setDeleting(true);
          try {
            await api.delete(`/users/${deleteId}`);
            setUsers((prev) => prev.map((u) =>
              u._id === deleteId ? { ...u, isActive: false } : u
            ));
            setShowConfirm(false);
            toast.success('Member deactivated');
          } catch (err) {
            toast.error(err.response?.data?.message || 'Something went wrong');
          } finally {
            setDeleting(false);
          }
        }}
        isLoading={deleting}
        title="Deactivate Member?"
        message="This member will be deactivated and can no longer log in."
        confirmLabel="Deactivate"
      />
    </div>
  );
};

export default Team;
