import { useState, useEffect, useCallback } from 'react';
import {
  LayoutDashboard, Target, IndianRupee, Trophy,
  TrendingUp, TrendingDown,
  Phone, Mail, Calendar, FileText, Clock,
} from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, PieChart, Pie, Cell,
} from 'recharts';
import toast from 'react-hot-toast';

import api                          from '../api/axios';
import { formatCurrencyShort }      from '../utils/formatCurrency';
import timeAgo                      from '../utils/timeAgo';
import { SkeletonCard }             from '../components/Skeleton';
import Avatar                       from '../components/Avatar';
import EmptyState                   from '../components/EmptyState';

// ─── Constants ─────────────────────────────────────────────────────────────
const STATUS_COLORS = {
  new:       '#6366f1',
  contacted: '#f59e0b',
  qualified: '#8b5cf6',
  proposal:  '#f97316',
  won:       '#10b981',
  lost:      '#ef4444',
};

const ACTIVITY_CONFIG = {
  call:      { Icon: Phone,     bg: 'bg-green-100',  text: 'text-green-600'  },
  email:     { Icon: Mail,      bg: 'bg-blue-100',   text: 'text-blue-600'   },
  meeting:   { Icon: Calendar,  bg: 'bg-purple-100', text: 'text-purple-600' },
  note:      { Icon: FileText,  bg: 'bg-gray-100',   text: 'text-gray-500'   },
  'follow-up': { Icon: Clock,   bg: 'bg-orange-100', text: 'text-orange-600' },
};

const MEDAL = ['🥇', '🥈', '🥉'];

// ─── KPI Card ───────────────────────────────────────────────────────────────
const KPICard = ({ icon: Icon, label, value, change, color }) => {
  const positive = change >= 0;
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
      <div className="flex justify-between items-start">
        {/* Icon */}
        <div className={`bg-${color}-50 rounded-lg p-3 text-${color}-600`}>
          <Icon size={22} />
        </div>

        {/* Change badge */}
        <span
          className={`inline-flex items-center gap-0.5 text-xs font-medium px-2 py-0.5 rounded-full ${
            positive
              ? 'bg-green-50 text-green-600'
              : 'bg-red-50 text-red-500'
          }`}
        >
          {positive
            ? <TrendingUp size={11} />
            : <TrendingDown size={11} />}
          {positive ? '+' : ''}{change}%
        </span>
      </div>

      <p className="text-2xl font-bold text-gray-900 mt-3">{value}</p>
      <p className="text-sm text-gray-500 mt-1">{label}</p>
    </div>
  );
};

// ─── Dashboard Page ─────────────────────────────────────────────────────────
const Dashboard = () => {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/dashboard');
      setData(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard');
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  // ── Loading skeleton ───────────────────────────────────────────────────
  if (loading) {
    return (
      <div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-6">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-800 rounded-xl p-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="font-medium">Error:</span>
          <span>{error}</span>
        </div>
        <button
          onClick={fetchDashboard}
          className="btn-secondary text-xs py-1 px-3 border-red-300 hover:bg-red-100 text-red-800 font-medium"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!data) {
    return (
      <EmptyState
        icon={LayoutDashboard}
        title="No dashboard data"
        subtitle="Add some leads and deals to view statistics."
      />
    );
  }

  // ── Loaded ─────────────────────────────────────────────────────────────
  return (
    <div>

      {/* ── Section 1: KPI Cards ────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard label="Total Leads"      value={data.totalLeads}                          icon={LayoutDashboard} color="blue"   change={12} />
        <KPICard label="Conversion Rate"  value={`${data.conversionRate}%`}                icon={Target}          color="green"  change={5}  />
        <KPICard label="Pipeline Value"   value={formatCurrencyShort(data.totalPipelineValue)} icon={IndianRupee} color="purple" change={8}  />
        <KPICard label="Deals Won"        value={data.totalDeals}                          icon={Trophy}          color="orange" change={-2} />
      </div>

      {/* ── Section 2: Charts ───────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-6">

        {/* Bar chart — Monthly Leads */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <h3 className="font-semibold text-gray-800 mb-4">Monthly Leads</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={data.monthlyLeads} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ borderRadius: '0.5rem', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              />
              <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} name="Leads" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie chart — Lead Status Distribution */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <h3 className="font-semibold text-gray-800 mb-2">Lead Status Distribution</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={data.leadsByStatus}
                dataKey="count"
                nameKey="status"
                cx="50%"
                cy="45%"
                outerRadius={80}
                innerRadius={50}
              >
                {data.leadsByStatus.map((entry, idx) => (
                  <Cell key={idx} fill={STATUS_COLORS[entry.status] || '#94a3b8'} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value, name) => [value, name.charAt(0).toUpperCase() + name.slice(1)]}
                contentStyle={{ borderRadius: '0.5rem', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              />
            </PieChart>
          </ResponsiveContainer>

          {/* Custom legend */}
          <div className="flex flex-wrap gap-3 justify-center mt-2">
            {data.leadsByStatus.map((entry, idx) => (
              <div key={idx} className="flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: STATUS_COLORS[entry.status] || '#94a3b8' }}
                />
                <span className="text-xs text-gray-600 capitalize">{entry.status}</span>
                <span className="text-xs text-gray-400">({entry.count})</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Section 3: Bottom Row ───────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-6">

        {/* Top Performers table */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 lg:col-span-2">
          <h3 className="font-semibold text-gray-800 mb-4">Top Performers</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wide">
                  <th className="text-left px-3 py-2 rounded-l-lg">Rank</th>
                  <th className="text-left px-3 py-2">Name</th>
                  <th className="text-right px-3 py-2">Won</th>
                  <th className="text-right px-3 py-2">Revenue</th>
                  <th className="text-right px-3 py-2 rounded-r-lg">Rate</th>
                </tr>
              </thead>
              <tbody>
                {data.topPerformers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center text-gray-400 py-6 text-sm">
                      No data yet
                    </td>
                  </tr>
                ) : (
                  data.topPerformers.map((p, idx) => (
                    <tr
                      key={idx}
                      className={`border-b border-gray-50 hover:bg-gray-50 transition-colors ${
                        idx % 2 === 0 ? 'bg-gray-50/5' : ''
                      }`}
                    >
                      <td className="px-3 py-3 text-base">
                        {idx < 3 ? MEDAL[idx] : <span className="text-gray-500 font-medium">{idx + 1}</span>}
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-2">
                          <Avatar name={p.name || ''} size="sm" />
                          <span className="font-medium text-gray-800">{p.name || 'Unknown'}</span>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-right font-medium text-gray-700">
                        {p.dealCount}
                      </td>
                      <td className="px-3 py-3 text-right font-medium text-gray-700">
                        {formatCurrencyShort(p.totalValue)}
                      </td>
                      <td className="px-3 py-3 text-right">
                        <span className="bg-green-50 text-green-600 text-xs font-medium px-2 py-0.5 rounded-full">
                          {p.dealCount > 0
                            ? ((p.dealCount / (data.totalDeals || 1)) * 100).toFixed(0)
                            : 0}%
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Activity feed */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <h3 className="font-semibold text-gray-800 mb-4">Recent Activity</h3>
          <div className="max-h-72 overflow-y-auto space-y-3 pr-1">
            {data.recentActivities.length === 0 ? (
              <p className="text-gray-400 text-sm text-center py-4">No recent activity</p>
            ) : (
              data.recentActivities.map((activity, idx) => {
                const config = ACTIVITY_CONFIG[activity.type] || ACTIVITY_CONFIG.note;
                const { Icon, bg, text } = config;
                return (
                  <div key={idx} className="flex items-start gap-3">
                    {/* Type icon */}
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${bg}`}>
                      <Icon size={14} className={text} />
                    </div>

                    {/* Content */}
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-gray-700 truncate leading-snug">
                        {activity.description}
                      </p>
                      {activity.lead?.title && (
                        <span className="text-xs text-indigo-600 truncate block">
                          {activity.lead.title}
                        </span>
                      )}
                      <span className="text-xs text-gray-400 block mt-0.5">
                        {timeAgo(activity.createdAt)}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
