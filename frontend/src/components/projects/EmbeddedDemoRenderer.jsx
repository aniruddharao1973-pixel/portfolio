import { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { Search } from 'lucide-react';

export function EmbeddedDemoRenderer({ demoType = 'NONE', demoConfig = {} }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');

  const rows = Array.isArray(demoConfig?.rows) ? demoConfig.rows : [];
  const kpis = Array.isArray(demoConfig?.kpis) ? demoConfig.kpis : [];
  const series = Array.isArray(demoConfig?.series) ? demoConfig.series : [];
  const columns = Array.isArray(demoConfig?.columns)
    ? demoConfig.columns
    : rows[0]
    ? Object.keys(rows[0])
    : [];

  const categories = useMemo(() => {
    const vals = new Set(rows.map((r) => r.category).filter(Boolean));
    return ['ALL', ...Array.from(vals)];
  }, [rows]);

  const filteredRows = useMemo(() => {
    return rows.filter((row) => {
      if (selectedCategory !== 'ALL' && row.category !== selectedCategory) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return Object.values(row).some((val) => String(val).toLowerCase().includes(q));
      }
      return true;
    });
  }, [rows, selectedCategory, searchQuery]);

  if (!demoType || demoType === 'NONE') return null;

  const chartType = demoConfig?.chartType || 'bar';
  const xKey = demoConfig?.xKey || 'label';
  const yKey = demoConfig?.yKey || 'value';

  return (
    <div className="arch-card p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-hairline">
        <div>
          <span className="eyebrow-label">Interactive Demonstration</span>
          <h3 className="font-display text-lg font-semibold text-ink mt-0.5">
            {demoConfig?.title || 'Embedded System View'}
          </h3>
        </div>
        <span className="px-2.5 py-1 text-[11px] font-mono uppercase bg-structural border border-hairline rounded-[3px]">
          {demoType}
        </span>
      </div>

      {kpis.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {kpis.map((kpi, idx) => (
            <div key={idx} className="p-5 bg-structural border border-black/[0.04] rounded-[18px]">
              <p className="eyebrow-label">{kpi.label}</p>
              <p className="font-display text-2xl font-semibold text-ink mt-1">{kpi.value}</p>
              {kpi.note && <p className="text-xs text-muted mt-1">{kpi.note}</p>}
            </div>
          ))}
        </div>
      )}

      {(demoType === 'CHART' || demoType === 'DASHBOARD') && series.length > 0 && (
        <div className="h-72 w-full bg-structural/50 border border-black/[0.05] rounded-[20px] p-4">
          <ResponsiveContainer width="100%" height="100%">
            {chartType === 'line' ? (
              <LineChart data={series}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E5EA" />
                <XAxis dataKey={xKey} tick={{ fontSize: 12, fill: '#6E6E73' }} />
                <YAxis tick={{ fontSize: 12, fill: '#6E6E73' }} />
                <Tooltip />
                <Line type="monotone" dataKey={yKey} stroke="#0071E3" strokeWidth={2.5} />
              </LineChart>
            ) : chartType === 'area' ? (
              <AreaChart data={series}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E5EA" />
                <XAxis dataKey={xKey} tick={{ fontSize: 12, fill: '#6E6E73' }} />
                <YAxis tick={{ fontSize: 12, fill: '#6E6E73' }} />
                <Tooltip />
                <Area type="monotone" dataKey={yKey} stroke="#0071E3" fill="#0071E3" fillOpacity={0.14} />
              </AreaChart>
            ) : (
              <BarChart data={series}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E5EA" />
                <XAxis dataKey={xKey} tick={{ fontSize: 12, fill: '#6E6E73' }} />
                <YAxis tick={{ fontSize: 12, fill: '#6E6E73' }} />
                <Tooltip />
                <Bar dataKey={yKey} fill="#0071E3" radius={[6, 6, 0, 0]} />
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      )}

      {(demoType === 'TABLE' || demoType === 'DASHBOARD') && rows.length > 0 && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px] max-w-xs">
              <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter dataset rows..."
                className="arch-input pl-9"
              />
            </div>
            {categories.length > 1 && (
              <div className="flex flex-wrap gap-1.5">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 text-xs font-mono rounded-[3px] border ${
                      selectedCategory === cat
                        ? 'bg-obsidian text-white border-obsidian'
                        : 'bg-surface text-muted border-hairline hover:text-ink'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="overflow-x-auto border border-hairline rounded-[4px]">
            <table className="w-full text-left text-sm">
              <thead className="bg-structural border-b border-hairline">
                <tr>
                  {columns.map((col) => (
                    <th key={col} className="px-4 py-2.5 font-mono text-xs uppercase text-muted">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline bg-surface">
                {filteredRows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-canvas/70">
                    {columns.map((col) => (
                      <td key={col} className="px-4 py-2.5 text-ink">
                        {String(row[col] ?? '')}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {demoType === 'CUSTOM_EMBED' && demoConfig?.embedUrl && (
        <div className="aspect-video border border-hairline rounded-[4px] overflow-hidden bg-canvas">
          <iframe
            src={demoConfig.embedUrl}
            title={demoConfig?.title || 'Embedded Demonstration'}
            className="w-full h-full border-0"
            loading="lazy"
            sandbox="allow-scripts allow-same-origin allow-forms"
          />
        </div>
      )}
    </div>
  );
}
