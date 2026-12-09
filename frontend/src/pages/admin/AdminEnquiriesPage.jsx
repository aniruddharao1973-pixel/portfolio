import { useEffect, useState } from 'react';
import { Search, Archive, Check, Trash2, MailOpen } from 'lucide-react';
import { contactApi } from '../../services/api.js';
import { useToast } from '../../context/ToastContext.jsx';

export function AdminEnquiriesPage() {
  const toast = useToast();
  const [messages, setMessages] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);

  const load = () => {
    contactApi
      .list({
        ...(statusFilter ? { status: statusFilter } : {}),
        ...(search.trim() ? { search: search.trim() } : {}),
      })
      .then((r) => setMessages(r.data || []));
  };

  useEffect(() => {
    load();
  }, [statusFilter]);

  const setStatus = async (msg, status) => {
    await contactApi.updateStatus(msg.id, status);
    toast.success(`Marked as ${status}`);
    if (selected?.id === msg.id) setSelected({ ...msg, status });
    load();
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this enquiry permanently?')) return;
    await contactApi.remove(id);
    toast.info('Enquiry deleted');
    if (selected?.id === id) setSelected(null);
    load();
  };

  return (
    <div className="space-y-8">
      <div className="pb-4 border-b border-hairline">
        <p className="eyebrow-label">INBOX</p>
        <h1 className="font-display text-2xl font-bold text-ink mt-1">Contact Enquiries</h1>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {['', 'UNREAD', 'READ', 'ARCHIVED'].map((st) => (
            <button
              key={st || 'ALL'}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 text-xs font-mono rounded-[3px] border ${
                statusFilter === st
                  ? 'bg-obsidian text-white border-obsidian'
                  : 'bg-surface text-muted border-hairline'
              }`}
            >
              {st || 'ALL'}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            load();
          }}
          className="flex gap-2"
        >
          <div className="relative">
            <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search enquiries..."
              className="arch-input pl-9 w-64"
            />
          </div>
          <button type="submit" className="arch-btn-secondary text-xs">
            Search
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-2.5">
          {messages.length === 0 ? (
            <div className="arch-card p-6 text-sm text-muted">No matching contact enquiries.</div>
          ) : (
            messages.map((msg) => (
              <button
                key={msg.id}
                type="button"
                onClick={() => {
                  setSelected(msg);
                  if (msg.status === 'UNREAD') setStatus(msg, 'READ');
                }}
                className={`w-full text-left arch-card p-4 space-y-1 transition-colors ${
                  selected?.id === msg.id ? 'border-cobalt bg-cobalt/[0.03]' : 'hover:border-ink'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display font-semibold text-sm text-ink truncate">
                    {msg.subject}
                  </span>
                  <span
                    className={`px-1.5 py-0.5 text-[10px] font-mono uppercase rounded ${
                      msg.status === 'UNREAD'
                        ? 'bg-cobalt text-white'
                        : msg.status === 'ARCHIVED'
                        ? 'bg-structural text-muted'
                        : 'bg-emerald/15 text-emerald'
                    }`}
                  >
                    {msg.status}
                  </span>
                </div>
                <p className="text-xs text-muted truncate">
                  {msg.name} ({msg.email})
                </p>
                <p className="text-[11px] font-mono text-muted">
                  {new Date(msg.createdAt).toLocaleString()}
                </p>
              </button>
            ))
          )}
        </div>

        <div className="lg:col-span-7">
          {selected ? (
            <div className="arch-card p-6 space-y-5">
              <div className="pb-4 border-b border-hairline flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-semibold text-ink">{selected.subject}</h2>
                  <p className="text-sm text-cobalt mt-0.5">
                    {selected.name} ·{' '}
                    <a href={`mailto:${selected.email}`} className="underline">
                      {selected.email}
                    </a>
                  </p>
                  <p className="text-xs font-mono text-muted mt-1">
                    Received {new Date(selected.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setStatus(selected, 'READ')}
                    className="arch-btn-secondary text-xs py-1.5 px-2.5"
                    title="Mark Read"
                  >
                    <Check className="w-3.5 h-3.5" /> Read
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatus(selected, 'UNREAD')}
                    className="arch-btn-secondary text-xs py-1.5 px-2.5"
                    title="Mark Unread"
                  >
                    <MailOpen className="w-3.5 h-3.5" /> Unread
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatus(selected, 'ARCHIVED')}
                    className="arch-btn-secondary text-xs py-1.5 px-2.5"
                    title="Archive"
                  >
                    <Archive className="w-3.5 h-3.5" /> Archive
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(selected.id)}
                    className="p-1.5 text-crimson border border-hairline rounded"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="whitespace-pre-wrap text-sm text-ink leading-relaxed">
                {selected.message}
              </div>
            </div>
          ) : (
            <div className="arch-card p-10 text-center text-sm text-muted">
              Select an enquiry from the list to read and manage it.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
