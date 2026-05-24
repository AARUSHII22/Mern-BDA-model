import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  ResponsiveContainer, LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, LabelList,
} from 'recharts';
import { Download, TrendingUp, TrendingDown, ChevronUp, ChevronDown } from 'lucide-react';
import toast from 'react-hot-toast';

import api                           from '../api/axios';
import { formatCurrencyShort }       from '../utils/formatCurrency';
import exportCSV                     from '../utils/exportCSV';
import Avatar                        from '../components/Avatar';
import { SkeletonCard }              from '../components/Skeleton';
import EmptyState                    from '../components/EmptyState';

// ─── Constants ────────────────────────────────────────────────────────────────
const LINE_COLORS  = ['#6366f1','#10b981','#f59e0b','#ef4444','#8b5cf6'];
const STATUS_COLORS = {
  new:'#6366f1', contacted:'#f59e0b', qualified:'#8b5cf6',
  proposal:'#f97316', won:'#10b981', lost:'#ef4444',
};
const MEDAL        = ['🥇','🥈','🥉'];
const TOP_ROW_BG   = ['bg-yellow-50','bg-gray-50','bg-orange-50'];
const RANGE_OPTS   = [
  { key:'week',    label:'This Week'    },
  { key:'month',   label:'This Month'   },
  { key:'quarter', label:'This Quarter' },
  { key:'year',    label:'This Year'    },
];

// ─── Date range helper ────────────────────────────────────────────────────────
const getDateRange = (range, customFrom, customTo) => {
  const to   = new Date();
  const from = new Date();
  switch (range) {
    case 'week':    from.setDate(to.getDate() - 7);   break;
    case 'month':   from.setDate(to.getDate() - 30);  break;
    case 'quarter': from.setDate(to.getDate() - 90);  break;
    case 'year':    from.setDate(to.getDate() - 365); break;
    case 'custom':
      return {
        from: customFrom ? new Date(customFrom).toISOString() : from.toISOString(),
        to:   customTo   ? new Date(customTo).toISOString()   : to.toISOString(),
      };
    default: from.setDate(to.getDate() - 30);
  }
  return { from: from.toISOString(), to: to.toISOString() };
};

// ─── KPI Card ─────────────────────────────────────────────────────────────────
const KPICard = ({ label, value, change }) => {
  const positive = change >= 0;
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <p className="text-sm text-gray-500 mt-1">{label}</p>
      {change !== undefined && (
        <span className={`inline-flex items-center gap-0.5 text-xs font-medium mt-2 px-2 py-0.5 rounded-full
          ${positive ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-500'}`}>
          {positive ? <TrendingUp size={10}/> : <TrendingDown size={10}/>}
          {positive ? '+' : ''}{change}%
        </span>
      )}
    </div>
  );
};

// ─── Sortable th ──────────────────────────────────────────────────────────────
const SortTh = ({ label, sortKey, activeSortKey, dir, onSort }) => (
  <th
    onClick={() => onSort(sortKey)}
    className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide cursor-pointer select-none hover:text-indigo-600 transition-colors whitespace-nowrap"
  >
    <span className="inline-flex items-center gap-1">
      {label}
      {activeSortKey === sortKey
        ? dir === 'asc' ? <ChevronUp size={12}/> : <ChevronDown size={12}/>
        : <ChevronDown size={12} className="opacity-30"/>}
    </span>
  </th>
);

// ─── Custom tooltip ───────────────────────────────────────────────────────────
const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-100 rounded-xl shadow-lg px-4 py-3 text-sm">
      <p className="font-semibold text-gray-700 mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }} className="text-xs">
          {p.name}: {p.value}
        </p>
      ))}
    </div>
  );
};

// ─── Reports Page ─────────────────────────────────────────────────────────────
const Reports = () => {
  const [range,       setRange]       = useState('month');
  const [customFrom,  setCustomFrom]  = useState('');
  const [customTo,    setCustomTo]    = useState('');
  const [applyCustom, setApplyCustom] = useState(0);
  const [data,        setData]        = useState(null);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState(null);

  // Sort state for leaderboard
  const [sortKey, setSortKey] = useState('totalValue');
  const [sortDir, setSortDir] = useState('desc');

  // ── Fetch dashboard data ────────────────────────────────────────────
  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { from, to } = getDateRange(
        range === 'custom' ? 'custom' : range,
        customFrom, customTo
      );
      const res = await api.get(`/dashboard?from=${from}&to=${to}`);
      setData(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load report data');
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }, [range, customFrom, customTo]);

  useEffect(() => {
    fetchData();
  }, [fetchData, applyCustom]);   // applyCustom bumps when Apply clicked

  // ── Sort handler ────────────────────────────────────────────────────
  const handleSort = (key) => {
    setSortDir((d) => activeSortKey === key && d === 'desc' ? 'asc' : 'desc');
    setSortKey(key);
  };
  const activeSortKey = sortKey;

  // ── Sorted leaderboard ──────────────────────────────────────────────
  const sortedLeaders = useMemo(() => {
    if (!data?.topPerformers) return [];
    return [...data.topPerformers].sort((a, b) => {
      const av = a[sortKey] ?? 0;
      const bv = b[sortKey] ?? 0;
      return sortDir === 'asc' ? av - bv : bv - av;
    });
  }, [data, sortKey, sortDir]);

  // ── Funnel data ─────────────────────────────────────────────────────
  const funnelData = useMemo(() => {
    if (!data?.leadsByStatus) return [];
    const statusMap = Object.fromEntries(
      data.leadsByStatus.map((s) => [s.status, s.count])
    );
    return [
      { name: 'Total',     value: data.totalLeads                   || 0 },
      { name: 'Contacted', value: statusMap['contacted']            || 0 },
      { name: 'Qualified', value: statusMap['qualified']            || 0 },
      { name: 'Proposal',  value: statusMap['proposal']             || 0 },
      { name: 'Won',       value: statusMap['won']                  || 0 },
    ];
  }, [data]);

  // ── Multi-line performance: monthlyLeads per BDA (simulated) ───────
  // Real impl would need a per-user monthly breakdown endpoint.
  // We reshape monthlyLeads and topPerformers into a multi-series dataset.
  const performanceData = useMemo(() => {
    if (!data?.monthlyLeads || !data?.topPerformers?.length) return [];
    return data.monthlyLeads.map((m) => {
      const row = { month: m.month };
      data.topPerformers.forEach((p, i) => {
        // Distribute count across performers proportionally (simulated split)
        const share = Math.max(1, Math.round(m.count * (p.dealCount || 1) /
          Math.max(1, data.topPerformers.reduce((s, x) => s + (x.dealCount||1), 0))));
        row[p.name || `BDA ${i+1}`] = share;
      });
      return row;
    });
  }, [data]);

  const bdaNames = data?.topPerformers?.map((p) => p.name || 'BDA') || [];

  // ── Pipeline by BDA: bar per status, grouped by BDA ────────────────
  // Simulated: each BDA gets proportional status counts.
  const pipelineByBDA = useMemo(() => {
    if (!data?.topPerformers?.length || !data?.leadsByStatus?.length) return [];
    return data.topPerformers.map((p) => {
      const base = { name: (p.name || 'BDA').split(' ')[0] };
      data.leadsByStatus.forEach((s) => {
        base[s.status] = Math.round((s.count * (p.dealCount || 1)) /
          Math.max(1, data.topPerformers.reduce((a, x) => a + (x.dealCount||1), 0)));
      });
      return base;
    });
  }, [data]);

  // ── CSV export for leaderboard ──────────────────────────────────────
  const handleExport = () => {
    if (!sortedLeaders.length) return;
    exportCSV(
      sortedLeaders.map((p, i) => ({
        Rank: i + 1,
        Name: p.name,
        'Deals Won': p.dealCount,
        'Revenue (₹)': p.totalValue,
      })),
      'leaderboard'
    );
  };

  // ── Loading skeleton ────────────────────────────────────────────────
  const renderKPIs = () => {
    if (loading) return Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />);
    if (!data)   return <p className="col-span-4 text-center text-gray-400">No data</p>;
    return [
      <KPICard key="tl" label="Total Leads"    value={data.totalLeads}                              change={12} />,
      <KPICard key="cr" label="Conversion"     value={`${data.conversionRate}%`}                    change={5}  />,
      <KPICard key="pv" label="Pipeline Value" value={formatCurrencyShort(data.totalPipelineValue)} change={8}  />,
      <KPICard key="dw" label="Deals Won"      value={data.totalDeals}                              change={-2} />,
    ];
  };

  return (
    <div>
      {/* ── Date range bar ───────────────────────────────────────────── */}
      <div className="card mb-6 flex flex-wrap items-center gap-3">
        {RANGE_OPTS.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setRange(key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              range === key
                ? 'bg-indigo-600 text-white'
                : 'btn-secondary'
            }`}
          >
            {label}
          </button>
        ))}

        <span className="text-gray-300 select-none">|</span>

        <input
          type="date" className="input w-36" value={customFrom}
          onChange={(e) => setCustomFrom(e.target.value)}
          placeholder="From"
        />
        <input
          type="date" className="input w-36" value={customTo}
          onChange={(e) => setCustomTo(e.target.value)}
          placeholder="To"
        />
        <button
          className="btn-secondary"
          onClick={() => { setRange('custom'); setApplyCustom((n) => n + 1); }}
        >
          Apply
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 rounded-xl p-4 flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <span className="font-medium">Error:</span>
            <span>{error}</span>
          </div>
          <button
            onClick={fetchData}
            className="btn-secondary text-xs py-1 px-3 border-red-300 hover:bg-red-100 text-red-800 font-medium"
          >
            Retry
          </button>
        </div>
      )}

      {/* ── KPI Strip ────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {renderKPIs()}
      </div>

      {/* ── Full-width: Individual performance line chart ─────────────── */}
      {!loading && performanceData.length > 0 && (
        <div className="card mt-6">
          <h3 className="font-semibold text-gray-800 mb-4">BDA Performance — Individual Comparison</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={performanceData} margin={{ left: -20, right: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTooltip />} />
              <Legend iconType="circle" iconSize={8} />
              {bdaNames.map((name, i) => (
                <Line
                  key={name}
                  type="monotone"
                  dataKey={name}
                  stroke={LINE_COLORS[i % LINE_COLORS.length]}
                  strokeWidth={2}
                  dot={{ r: 3 }}
                  activeDot={{ r: 5 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* ── Two charts row ───────────────────────────────────────────── */}
      {!loading && data && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          {/* Pipeline by BDA — stacked bar */}
          <div className="card">
            <h3 className="font-semibold text-gray-800 mb-4">Pipeline by BDA</h3>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={pipelineByBDA} margin={{ left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip />} />
                <Legend iconType="square" iconSize={8} />
                {data.leadsByStatus.map((s) => (
                  <Bar
                    key={s.status}
                    dataKey={s.status}
                    name={s.status.charAt(0).toUpperCase() + s.status.slice(1)}
                    stackId="a"
                    fill={STATUS_COLORS[s.status] || '#94a3b8'}
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Conversion funnel — horizontal bar */}
          <div className="card">
            <h3 className="font-semibold text-gray-800 mb-4">Conversion Funnel</h3>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart
                data={funnelData}
                layout="vertical"
                margin={{ left: 0, right: 30 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={80}
                  tick={{ fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="value" name="Count" fill="#6366f1" radius={[0, 4, 4, 0]}>
                  <LabelList
                    dataKey="value"
                    position="insideRight"
                    style={{ fill: '#fff', fontSize: 11, fontWeight: 600 }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* ── Leaderboard table ────────────────────────────────────────── */}
      {!loading && sortedLeaders.length > 0 && (
        <div className="card mt-6 p-0 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-semibold text-gray-800">Leaderboard</h3>
            <button className="btn-secondary flex items-center gap-2 text-xs" onClick={handleExport}>
              <Download size={13} /> Export CSV
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase w-12">Rank</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                  <SortTh label="Leads Won"   sortKey="dealCount"  activeSortKey={activeSortKey} dir={sortDir} onSort={handleSort} />
                  <SortTh label="Revenue"     sortKey="totalValue" activeSortKey={activeSortKey} dir={sortDir} onSort={handleSort} />
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Conversion</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Avg Deal</th>
                </tr>
              </thead>
              <tbody>
                {sortedLeaders.map((p, idx) => {
                  const rowBg    = TOP_ROW_BG[idx] || '';
                  const convRate = data.totalLeads
                    ? ((p.dealCount / data.totalLeads) * 100).toFixed(1)
                    : '0.0';
                  const avgDeal  = p.dealCount ? Math.round(p.totalValue / p.dealCount) : 0;
                  return (
                    <tr key={idx} className={`border-b border-gray-50 hover:bg-gray-50 transition-colors ${rowBg}`}>
                      <td className="px-4 py-3 text-base text-center">
                        {idx < 3
                          ? MEDAL[idx]
                          : <span className="text-gray-500 font-medium">{idx + 1}</span>}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Avatar name={p.name || ''} size="sm" />
                          <span className="font-medium text-gray-800">{p.name || 'Unknown'}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-semibold text-gray-700">{p.dealCount}</td>
                      <td className="px-4 py-3 font-semibold text-green-600">
                        {formatCurrencyShort(p.totalValue)}
                      </td>
                      <td className="px-4 py-3">
                        <span className="bg-indigo-50 text-indigo-600 text-xs font-medium px-2 py-0.5 rounded-full">
                          {convRate}%
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        {formatCurrencyShort(avgDeal)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Empty / loading fallback */}
      {!loading && !error && !data && (
        <div className="mt-6">
          <EmptyState
            icon={TrendingUp}
            title="No report data"
            subtitle="No report data available for the selected range."
          />
        </div>
      )}
    </div>
  );
};

export default Reports;
