'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  X, Download, Mail, Calendar, Clock, Share2,
  FileText, Check, Copy, Loader2, RefreshCw,
  Trash2, Cloud, Link, ChevronRight, Zap,
} from 'lucide-react';
import { Expense } from '@/types/expense';
import {
  EXPORT_TEMPLATES,
  CLOUD_INTEGRATIONS,
  ExportHistoryEntry,
  ScheduleConfig,
  buildCSV,
  buildCategoryAnalysisJSON,
  buildFullBackupJSON,
  triggerDownload,
  openPDFPrint,
  calcNextRun,
  generateShareId,
} from '@/lib/cloudExportUtils';
import { formatCurrency, generateId, getTodayString } from '@/lib/utils';

type Tab = 'templates' | 'integrations' | 'schedule' | 'history' | 'share';

const STORAGE_KEY = 'cloud-export-hub';

// Deterministic QR-code-shaped SVG — no external library needed
function QRCode({ value, size = 148 }: { value: string; size?: number }) {
  const N = 21;
  const seed = value.split('').reduce((a, c, i) => a + c.charCodeAt(0) * (i + 1), 0);

  const finderDark = (r: number, c: number): boolean | null => {
    const cell = (dr: number, dc: number) =>
      dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4);
    if (r < 7 && c < 7)         return cell(r, c);
    if (r < 7 && c >= N - 7)    return cell(r, c - (N - 7));
    if (r >= N - 7 && c < 7)    return cell(r - (N - 7), c);
    return null;
  };

  const cells = Array.from({ length: N }, (_, r) =>
    Array.from({ length: N }, (_, c) => {
      const f = finderDark(r, c);
      if (f !== null) return f;
      if (r === 6 || c === 6) return (r + c) % 2 === 0; // timing strips
      if (r === 7 || c === 7) return false;              // separator
      return (((r * N + c) * 1103515245 + seed * 12345) >>> 0) % 3 !== 0;
    })
  );

  return (
    <svg viewBox={`-1 -1 ${N + 2} ${N + 2}`} width={size} height={size}>
      <rect x={-1} y={-1} width={N + 2} height={N + 2} fill="white" />
      {cells.flatMap((row, r) =>
        row.map((dark, c) =>
          dark
            ? <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#1e293b" />
            : null
        )
      )}
    </svg>
  );
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  expenses: Expense[];
}

export default function CloudExportDrawer({ isOpen, onClose, expenses }: Props) {
  const [tab, setTab]                       = useState<Tab>('templates');
  const [connected, setConnected]           = useState<Set<string>>(new Set());
  const [connecting, setConnecting]         = useState<string | null>(null);
  const [history, setHistory]               = useState<ExportHistoryEntry[]>([]);
  const [schedule, setSchedule]             = useState<ScheduleConfig>({
    enabled: false, frequency: 'weekly', format: 'csv', destination: 'email', email: '',
  });
  const [scheduleSaved, setScheduleSaved]   = useState(false);
  const [emailInput, setEmailInput]         = useState('');
  const [sendingEmail, setSendingEmail]     = useState(false);
  const [emailSent, setEmailSent]           = useState(false);
  const [exportingId, setExportingId]       = useState<string | null>(null);
  const [shareLink, setShareLink]           = useState('');
  const [shareExpiry, setShareExpiry]       = useState('7d');
  const [copied, setCopied]                 = useState(false);

  // Hydrate from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const d = JSON.parse(raw);
      if (d.connected)   setConnected(new Set(d.connected));
      if (d.history)     setHistory(d.history);
      if (d.schedule)    setSchedule(d.schedule);
      if (d.emailInput)  setEmailInput(d.emailInput);
    } catch {}
  }, []);

  const persist = useCallback((updates: Record<string, unknown>) => {
    const prev = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...prev, ...updates }));
  }, []);

  // ESC / scroll lock
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [isOpen, onClose]);

  const pushHistory = useCallback((entry: ExportHistoryEntry) => {
    setHistory(prev => {
      const next = [entry, ...prev].slice(0, 50);
      persist({ history: next });
      return next;
    });
  }, [persist]);

  // ── Template export ──────────────────────────────────────────────────────────
  const handleTemplateExport = useCallback(async (templateId: string) => {
    const template = EXPORT_TEMPLATES.find(t => t.id === templateId)!;
    const filtered = template.filter(expenses);
    setExportingId(templateId);
    await new Promise(r => setTimeout(r, 700));

    const base = `${templateId}-${getTodayString()}`;
    if (template.format === 'csv') {
      triggerDownload(buildCSV(filtered), `${base}.csv`, 'text/csv;charset=utf-8;');
    } else if (template.format === 'pdf') {
      openPDFPrint(filtered, template.name);
    } else if (templateId === 'category-analysis') {
      triggerDownload(buildCategoryAnalysisJSON(filtered), `${base}.json`, 'application/json');
    } else {
      triggerDownload(buildFullBackupJSON(filtered), `${base}.json`, 'application/json');
    }

    pushHistory({
      id: generateId(),
      timestamp: new Date().toISOString(),
      templateName: template.name,
      format: template.format,
      recordCount: filtered.length,
      status: 'completed',
      destination: 'Local Download',
    });
    setExportingId(null);
  }, [expenses, pushHistory]);

  // ── Integration connect/disconnect ────────────────────────────────────────────
  const handleConnect = useCallback(async (id: string) => {
    if (connected.has(id)) {
      setConnected(prev => {
        const next = new Set(prev); next.delete(id);
        persist({ connected: [...next] });
        return next;
      });
      return;
    }
    setConnecting(id);
    await new Promise(r => setTimeout(r, 1500));
    setConnected(prev => {
      const next = new Set(prev); next.add(id);
      persist({ connected: [...next] });
      return next;
    });
    setConnecting(null);
  }, [connected, persist]);

  // ── Email send ────────────────────────────────────────────────────────────────
  const handleSendEmail = useCallback(async () => {
    if (!emailInput) return;
    setSendingEmail(true);
    await new Promise(r => setTimeout(r, 1500));
    setSendingEmail(false);
    setEmailSent(true);
    persist({ emailInput });
    pushHistory({
      id: generateId(),
      timestamp: new Date().toISOString(),
      templateName: 'Manual Export',
      format: 'csv',
      recordCount: expenses.length,
      status: 'completed',
      destination: `Email → ${emailInput}`,
    });
    setTimeout(() => setEmailSent(false), 3000);
  }, [emailInput, expenses.length, pushHistory, persist]);

  // ── Schedule save ─────────────────────────────────────────────────────────────
  const handleSaveSchedule = useCallback(() => {
    persist({ schedule });
    setScheduleSaved(true);
    if (schedule.enabled) {
      const dest = CLOUD_INTEGRATIONS.find(i => i.id === schedule.destination)?.name ?? schedule.destination;
      pushHistory({
        id: generateId(),
        timestamp: new Date().toISOString(),
        templateName: `${schedule.frequency.charAt(0).toUpperCase() + schedule.frequency.slice(1)} Auto-Export`,
        format: schedule.format,
        recordCount: expenses.length,
        status: 'scheduled',
        destination: dest,
      });
    }
    setTimeout(() => setScheduleSaved(false), 2500);
  }, [schedule, persist, pushHistory, expenses.length]);

  // ── Share ─────────────────────────────────────────────────────────────────────
  const handleGenerateLink = useCallback(() => {
    setShareLink(`https://exptrack.app/share/${generateShareId()}`);
  }, []);

  const handleCopyLink = useCallback(async () => {
    try { await navigator.clipboard.writeText(shareLink); } catch {}
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [shareLink]);

  const TABS: { id: Tab; label: string; Icon: React.ElementType }[] = [
    { id: 'templates',    label: 'Templates',    Icon: FileText  },
    { id: 'integrations', label: 'Integrations', Icon: Cloud     },
    { id: 'schedule',     label: 'Schedule',     Icon: Calendar  },
    { id: 'history',      label: 'History',      Icon: Clock     },
    { id: 'share',        label: 'Share',        Icon: Share2    },
  ];

  const FORMAT_COLOR: Record<string, string> = {
    csv:  'bg-sky-100 text-sky-700',
    json: 'bg-violet-100 text-violet-700',
    pdf:  'bg-rose-100 text-rose-700',
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-40 bg-black/40 backdrop-blur-sm transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      />

      {/* Slide-over drawer */}
      <div
        className={`fixed inset-y-0 right-0 z-50 w-full sm:w-[460px] bg-white shadow-2xl flex flex-col transform transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* ── Header ─────────────────────────────────────────────────────────── */}
        <div className="shrink-0 px-5 pt-5 pb-0 border-b border-slate-100">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-sm shrink-0">
                <Cloud size={17} className="text-white" />
              </div>
              <div>
                <h2 className="font-bold text-slate-900 leading-tight">Export Hub</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {expenses.length} records · {connected.size} integration{connected.size !== 1 ? 's' : ''} connected
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex items-center gap-0.5 -mx-5 px-5 overflow-x-auto">
            {TABS.map(({ id, label, Icon }) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium border-b-2 whitespace-nowrap -mb-px transition-all ${
                  tab === id
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                }`}
              >
                <Icon size={13} />
                {label}
                {id === 'history' && history.length > 0 && (
                  <span className="bg-slate-200 text-slate-600 text-[9px] font-bold px-1.5 py-0.5 rounded-full leading-none">
                    {history.length}
                  </span>
                )}
                {id === 'integrations' && connected.size > 0 && (
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* ── Scrollable body ─────────────────────────────────────────────────── */}
        <div className="flex-1 overflow-y-auto px-5 py-5">

          {/* ─── TEMPLATES ─── */}
          {tab === 'templates' && (
            <div className="space-y-3">
              <p className="text-xs text-slate-500 mb-4 leading-relaxed">
                Pre-configured export formats for common use cases. Filters and structure are applied automatically.
              </p>
              {EXPORT_TEMPLATES.map(template => {
                const filtered  = template.filter(expenses);
                const total     = filtered.reduce((s, e) => s + e.amount, 0);
                const exporting = exportingId === template.id;
                return (
                  <div
                    key={template.id}
                    className="border border-slate-200 rounded-2xl p-4 hover:border-indigo-200 hover:shadow-sm transition-all"
                  >
                    <div className="flex items-start gap-3">
                      <span className="text-2xl shrink-0 mt-0.5">{template.icon}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-semibold text-sm text-slate-800">{template.name}</h4>
                          <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-md ${template.badge}`}>
                            {template.format}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{template.description}</p>
                        <p className="text-xs text-slate-400 mt-1.5 font-medium">
                          {filtered.length} record{filtered.length !== 1 ? 's' : ''}
                          {filtered.length > 0 && ` · ${formatCurrency(total)}`}
                        </p>
                      </div>
                      <button
                        onClick={() => handleTemplateExport(template.id)}
                        disabled={exporting || filtered.length === 0}
                        className="shrink-0 flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-indigo-600 border border-indigo-200 rounded-xl hover:bg-indigo-600 hover:text-white hover:border-indigo-600 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                      >
                        {exporting
                          ? <><Loader2 size={12} className="animate-spin" /> Exporting…</>
                          : <><Download size={12} /> Export</>
                        }
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ─── INTEGRATIONS ─── */}
          {tab === 'integrations' && (
            <div className="space-y-2.5">
              <p className="text-xs text-slate-500 mb-4 leading-relaxed">
                Connect your tools to send exports directly — no manual downloading required.
              </p>
              {CLOUD_INTEGRATIONS.map(integration => {
                const isConnected  = connected.has(integration.id);
                const isConnecting = connecting === integration.id;
                const isEmail      = integration.id === 'email';
                return (
                  <div
                    key={integration.id}
                    className={`border rounded-2xl p-4 transition-all ${
                      isConnected ? 'border-emerald-200 bg-emerald-50/40' : 'border-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xl w-8 text-center shrink-0">{integration.icon}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold text-sm text-slate-800">{integration.name}</h4>
                          {isConnected && (
                            <span className="flex items-center gap-1 text-[10px] font-semibold text-emerald-600">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                              Live
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 truncate">{integration.description}</p>
                      </div>
                      <button
                        onClick={() => handleConnect(integration.id)}
                        disabled={isConnecting}
                        className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border transition-all disabled:opacity-60 ${
                          isConnected
                            ? 'border-red-200 text-red-500 hover:bg-red-50'
                            : 'border-indigo-200 text-indigo-600 hover:bg-indigo-600 hover:text-white hover:border-indigo-600'
                        }`}
                      >
                        {isConnecting
                          ? <><Loader2 size={11} className="animate-spin" /> Connecting…</>
                          : isConnected
                            ? 'Disconnect'
                            : <> Connect <ChevronRight size={11} /></>
                        }
                      </button>
                    </div>

                    {/* Email input when connected */}
                    {isEmail && isConnected && (
                      <div className="mt-3 pt-3 border-t border-emerald-200">
                        <p className="text-xs font-medium text-slate-600 mb-2">Send current data to:</p>
                        <div className="flex gap-2">
                          <input
                            type="email"
                            value={emailInput}
                            onChange={e => setEmailInput(e.target.value)}
                            placeholder="you@example.com"
                            className="flex-1 min-w-0 px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                          <button
                            onClick={handleSendEmail}
                            disabled={sendingEmail || emailSent || !emailInput}
                            className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                          >
                            {sendingEmail
                              ? <Loader2 size={11} className="animate-spin" />
                              : emailSent
                                ? <><Check size={11} /> Sent!</>
                                : <><Mail size={11} /> Send</>
                            }
                          </button>
                        </div>
                      </div>
                    )}

                    {/* OAuth integrations show sync status when connected */}
                    {!isEmail && isConnected && (
                      <div className="mt-3 pt-3 border-t border-emerald-200 flex items-center justify-between">
                        <p className="text-xs text-slate-500">Ready · Auto-sync enabled</p>
                        <button className="flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-700 font-medium transition-colors">
                          <RefreshCw size={11} /> Sync now
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* ─── SCHEDULE ─── */}
          {tab === 'schedule' && (
            <div className="space-y-5">
              {/* Master toggle */}
              <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-2xl">
                <div>
                  <h4 className="font-semibold text-sm text-slate-800">Automatic Backups</h4>
                  <p className="text-xs text-slate-500 mt-0.5">Export your data on a recurring schedule</p>
                </div>
                <button
                  onClick={() => setSchedule(s => ({ ...s, enabled: !s.enabled }))}
                  className={`relative w-12 h-6 rounded-full transition-colors duration-200 ${
                    schedule.enabled ? 'bg-indigo-600' : 'bg-slate-300'
                  }`}
                >
                  <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform duration-200 ${
                    schedule.enabled ? 'translate-x-6' : 'translate-x-0'
                  }`} />
                </button>
              </div>

              {schedule.enabled ? (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2.5">Frequency</label>
                    <div className="grid grid-cols-3 gap-2">
                      {(['daily', 'weekly', 'monthly'] as const).map(f => (
                        <button
                          key={f}
                          onClick={() => setSchedule(s => ({ ...s, frequency: f }))}
                          className={`py-2.5 text-xs font-semibold rounded-xl border capitalize transition-all ${
                            schedule.frequency === f
                              ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                              : 'border-slate-200 text-slate-600 hover:border-indigo-300 hover:text-indigo-600'
                          }`}
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2.5">Format</label>
                    <div className="grid grid-cols-2 gap-2">
                      {(['csv', 'json'] as const).map(f => (
                        <button
                          key={f}
                          onClick={() => setSchedule(s => ({ ...s, format: f }))}
                          className={`py-2.5 text-xs font-semibold rounded-xl border uppercase transition-all ${
                            schedule.format === f
                              ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                              : 'border-slate-200 text-slate-600 hover:border-indigo-300 hover:text-indigo-600'
                          }`}
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2.5">Destination</label>
                    <select
                      value={schedule.destination}
                      onChange={e => setSchedule(s => ({ ...s, destination: e.target.value }))}
                      className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-700 bg-white"
                    >
                      {CLOUD_INTEGRATIONS.map(i => (
                        <option
                          key={i.id}
                          value={i.id}
                          disabled={i.id !== 'email' && !connected.has(i.id)}
                        >
                          {i.icon} {i.name}{i.id !== 'email' && !connected.has(i.id) ? ' — not connected' : ''}
                        </option>
                      ))}
                    </select>
                    {schedule.destination !== 'email' && !connected.has(schedule.destination) && (
                      <p className="text-xs text-amber-600 mt-1.5 flex items-center gap-1">
                        Connect this service first in the Integrations tab.
                      </p>
                    )}
                  </div>

                  {schedule.destination === 'email' && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2.5">Delivery Email</label>
                      <input
                        type="email"
                        value={schedule.email}
                        onChange={e => setSchedule(s => ({ ...s, email: e.target.value }))}
                        placeholder="you@example.com"
                        className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-700"
                      />
                    </div>
                  )}

                  <div className="flex items-center gap-3 p-3.5 bg-indigo-50 border border-indigo-200 rounded-xl">
                    <Zap size={16} className="text-indigo-500 shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-indigo-700">Next scheduled run</p>
                      <p className="text-xs text-indigo-600 mt-0.5">{calcNextRun(schedule.frequency)}</p>
                    </div>
                  </div>

                  <button
                    onClick={handleSaveSchedule}
                    className="w-full flex items-center justify-center gap-2 py-2.5 text-sm font-semibold bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors"
                  >
                    {scheduleSaved
                      ? <><Check size={15} /> Schedule Saved!</>
                      : 'Save Schedule'
                    }
                  </button>
                </>
              ) : (
                <div className="text-center py-12">
                  <Calendar size={36} className="mx-auto text-slate-300 mb-3" />
                  <p className="text-sm text-slate-500 font-medium">Enable automatic backups above</p>
                  <p className="text-xs text-slate-400 mt-1">
                    Your data will export automatically on your chosen schedule
                  </p>
                </div>
              )}
            </div>
          )}

          {/* ─── HISTORY ─── */}
          {tab === 'history' && (
            <div>
              {history.length === 0 ? (
                <div className="text-center py-12">
                  <Clock size={36} className="mx-auto text-slate-300 mb-3" />
                  <p className="text-sm text-slate-500 font-medium">No export history yet</p>
                  <p className="text-xs text-slate-400 mt-1">
                    Exports will appear here once you start exporting
                  </p>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-xs text-slate-500">{history.length} export{history.length !== 1 ? 's' : ''}</p>
                    <button
                      onClick={() => { setHistory([]); persist({ history: [] }); }}
                      className="flex items-center gap-1 text-xs text-red-500 hover:text-red-600 font-medium transition-colors"
                    >
                      <Trash2 size={11} /> Clear all
                    </button>
                  </div>
                  <div className="space-y-2">
                    {history.map(entry => (
                      <div
                        key={entry.id}
                        className="flex items-start gap-3 p-3.5 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
                      >
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm shrink-0 ${
                          entry.status === 'completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                        }`}>
                          {entry.status === 'completed' ? '✓' : '⏰'}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="text-xs font-semibold text-slate-700">{entry.templateName}</p>
                            <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-md ${FORMAT_COLOR[entry.format]}`}>
                              {entry.format}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            {new Date(entry.timestamp).toLocaleDateString('en-US', {
                              month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
                            })}
                            &nbsp;·&nbsp;{entry.recordCount} records
                            {entry.destination !== 'Local Download' && ` → ${entry.destination}`}
                          </p>
                        </div>
                        <span className={`shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${
                          entry.status === 'completed'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-amber-100 text-amber-700'
                        }`}>
                          {entry.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {/* ─── SHARE ─── */}
          {tab === 'share' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                  Shareable Snapshot
                </h3>
                <p className="text-xs text-slate-500 mb-4 leading-relaxed">
                  Generate a read-only link to share your expense data with accountants, partners, or team members.
                </p>

                {/* Expiry */}
                <div className="mb-4">
                  <label className="block text-xs font-medium text-slate-600 mb-2">Link Expiry</label>
                  <div className="grid grid-cols-4 gap-2">
                    {[['24h', '24 hr'], ['7d', '7 days'], ['30d', '30 days'], ['never', 'Never']].map(([val, label]) => (
                      <button
                        key={val}
                        onClick={() => { setShareExpiry(val); setShareLink(''); }}
                        className={`py-1.5 text-[11px] font-semibold rounded-lg border transition-all ${
                          shareExpiry === val
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'border-slate-200 text-slate-600 hover:border-indigo-300'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {!shareLink ? (
                  <button
                    onClick={handleGenerateLink}
                    className="w-full flex items-center justify-center gap-2 py-3 text-sm font-semibold bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-xl hover:from-indigo-700 hover:to-violet-700 transition-all shadow-sm"
                  >
                    <Share2 size={15} />
                    Generate Share Link
                  </button>
                ) : (
                  <div className="space-y-5">
                    {/* Link row */}
                    <div className="flex items-center gap-2 p-3 bg-slate-50 border border-slate-200 rounded-xl">
                      <Link size={13} className="text-indigo-400 shrink-0" />
                      <p className="flex-1 text-xs text-slate-600 font-mono truncate">{shareLink}</p>
                      <button
                        onClick={handleCopyLink}
                        className={`shrink-0 flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg transition-all ${
                          copied
                            ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                            : 'bg-white border border-slate-200 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-200'
                        }`}
                      >
                        {copied ? <><Check size={11} /> Copied!</> : <><Copy size={11} /> Copy</>}
                      </button>
                    </div>

                    {/* QR code */}
                    <div className="flex flex-col items-center gap-3 py-2">
                      <div className="p-3 bg-white border-2 border-slate-200 rounded-2xl shadow-sm">
                        <QRCode value={shareLink} size={148} />
                      </div>
                      <p className="text-xs text-slate-400">Scan to open on any device</p>
                    </div>

                    <button
                      onClick={() => setShareLink('')}
                      className="w-full py-2 text-xs font-medium text-slate-500 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
                    >
                      Regenerate link
                    </button>
                  </div>
                )}
              </div>

              {/* Privacy callout */}
              {shareLink && (
                <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl">
                  <p className="text-xs font-semibold text-amber-700 mb-1">Privacy Note</p>
                  <p className="text-xs text-amber-600 leading-relaxed">
                    This link provides read-only access to a snapshot taken now.
                    {shareExpiry !== 'never'
                      ? ` It expires in ${shareExpiry === '24h' ? '24 hours' : shareExpiry === '7d' ? '7 days' : '30 days'}.`
                      : ' It never expires — regenerate to revoke access.'
                    }
                  </p>
                </div>
              )}

              {/* Snapshot stats */}
              <div>
                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Snapshot Summary</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                    <p className="text-xs text-slate-500">Total Records</p>
                    <p className="text-2xl font-bold text-slate-900 mt-0.5">{expenses.length}</p>
                  </div>
                  <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                    <p className="text-xs text-slate-500">Total Spend</p>
                    <p className="text-2xl font-bold text-slate-900 mt-0.5">
                      {formatCurrency(expenses.reduce((s, e) => s + e.amount, 0))}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </>
  );
}
