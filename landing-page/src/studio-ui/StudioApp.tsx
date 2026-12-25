import TrackMargLogo from '../components/brand/TrackMargLogo';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckSquare,
  FileText,
  LayoutDashboard,
  Moon,
  Printer,
  Search,
  Share2,
  Sun,
  Truck,
} from 'lucide-react';
import {
  formatINR,
  INITIAL_MACHINES,
  INITIAL_SHIFTS,
  type StudioShiftRow,
} from './studioData';
import './studio.css';

type PageKey = 'overview' | 'fleet' | 'approvals' | 'invoices' | 'compliance';

const NAV_ITEMS: { key: PageKey; label: string; group: string; icon: React.ReactNode }[] = [
  { key: 'overview', label: 'Overview', group: 'OPERATIONS', icon: <LayoutDashboard size={16} /> },
  { key: 'fleet', label: 'Machines & Fleet', group: 'OPERATIONS', icon: <Truck size={16} /> },
  { key: 'approvals', label: 'Approvals', group: 'OPERATIONS', icon: <CheckSquare size={16} /> },
  { key: 'invoices', label: 'Invoices & GST', group: 'FINANCE', icon: <FileText size={16} /> },
  { key: 'compliance', label: 'Doc Reminders', group: 'COMPLIANCE', icon: <AlertTriangle size={16} /> },
];

const PAGE_TITLES: Record<PageKey, string> = {
  overview: 'Overview',
  fleet: 'Machines & Fleet',
  approvals: 'Approvals Queue',
  invoices: 'Invoices & GST Reports',
  compliance: 'Compliance & Reminders',
};

function badgeTone(status: string) {
  if (status === 'approved' || status === 'Active Dig' || status === 'Completed' || status === 'Valid') return 'tme-green';
  if (status === 'pending' || status === 'Pending' || status.includes('left')) return 'tme-amber';
  if (status === 'billed' || status === 'In Transit') return 'tme-blue';
  return 'tme-red';
}

export default function StudioApp() {
  const navigate = useNavigate();
  const [page, setPage] = useState<PageKey>('overview');
  const [dark, setDark] = useState(false);
  const [query, setQuery] = useState('');
  const [fleetFilter, setFleetFilter] = useState<'All' | 'Excavator' | 'Backhoe' | 'Tipper'>('All');
  const [approvalFilter, setApprovalFilter] = useState<'pending' | 'approved' | 'all'>('pending');
  const [shifts, setShifts] = useState<StudioShiftRow[]>(INITIAL_SHIFTS);
  const [companyName, setCompanyName] = useState('TrackMarg Earthmovers Pvt Ltd');
  const [gstin, setGstin] = useState('27AABCT1332L1ZM');
  const [applyGst, setApplyGst] = useState(true);
  const [selectedClient, setSelectedClient] = useState('Sahyadri Infra Pvt Ltd');
  const [toast, setToast] = useState<string | null>(null);

  const pendingCount = useMemo(() => shifts.filter((s) => s.status === 'pending').length, [shifts]);
  const totalRevenue = useMemo(() => shifts.reduce((s, r) => s + r.qty * r.rate, 0), [shifts]);
  const collected = useMemo(
    () => shifts.filter((r) => r.status !== 'pending').reduce((s, r) => s + r.qty * r.rate, 0),
    [shifts],
  );
  const outstanding = totalRevenue - collected;

  const q = query.trim().toLowerCase();
  const filteredMachines = useMemo(
    () =>
      INITIAL_MACHINES.filter((m) => {
        const matchType = fleetFilter === 'All' || m.type === fleetFilter;
        const matchQ =
          !q ||
          m.name.toLowerCase().includes(q) ||
          m.code.toLowerCase().includes(q) ||
          m.operator.toLowerCase().includes(q) ||
          m.site.toLowerCase().includes(q);
        return matchType && matchQ;
      }),
    [fleetFilter, q],
  );

  const filteredShifts = useMemo(
    () =>
      shifts.filter((s) => {
        const matchStatus = approvalFilter === 'all' || s.status === approvalFilter;
        const matchQ =
          !q ||
          s.machineName.toLowerCase().includes(q) ||
          s.client.toLowerCase().includes(q) ||
          s.operator.toLowerCase().includes(q) ||
          s.site.toLowerCase().includes(q);
        return matchStatus && matchQ;
      }),
    [shifts, approvalFilter, q],
  );

  const clients = useMemo(() => Array.from(new Set(shifts.map((s) => s.client))), [shifts]);
  const reportRows = useMemo(
    () => shifts.filter((s) => s.client === selectedClient && s.status !== 'pending'),
    [shifts, selectedClient],
  );
  const subtotal = reportRows.reduce((s, r) => s + r.qty * r.rate, 0);
  const gstAmount = applyGst ? Math.round(subtotal * 0.18) : 0;
  const grandTotal = subtotal + gstAmount;

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2500);
  };

  const approveShift = (id: string) => {
    setShifts((prev) => prev.map((r) => (r.id === id ? { ...r, status: 'approved' } : r)));
    showToast('Shift approved and queued for invoicing.');
  };

  const markBilled = () => {
    const ids = new Set(reportRows.map((r) => r.id));
    if (!ids.size) return;
    setShifts((prev) => prev.map((r) => (ids.has(r.id) ? { ...r, status: 'billed' } : r)));
    showToast(`Marked ${ids.size} shift(s) billed for ${selectedClient}.`);
  };

  const shareWhatsApp = () => {
    const text = encodeURIComponent(
      `Tax Invoice — ${companyName}\nClient: ${selectedClient}\nShifts: ${reportRows.length}\nTotal Payable: ${formatINR(grandTotal)}`,
    );
    window.open(`https://wa.me/?text=${text}`, '_blank', 'noopener,noreferrer');
  };

  const groups = ['OPERATIONS', 'FINANCE', 'COMPLIANCE'];

  return (
    <div className={`tme ${dark ? 'tme-dark' : ''}`}>
      {/* Fixed Left Enterprise Sidebar */}
      <aside className="tme-sidebar">
        <div>
          <button type="button" className="tme-brand" onClick={() => navigate('/')}>
            <TrackMargLogo size={24} textSize={16} />
          </button>

          {groups.map((grp) => (
            <div key={grp}>
              <div className="tme-nav-section">{grp}</div>
              {NAV_ITEMS.filter((i) => i.group === grp).map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className={`tme-nav-btn ${page === item.key ? 'active' : ''}`}
                  onClick={() => setPage(item.key)}
                >
                  <span className="l">{item.icon} {item.label}</span>
                  {item.key === 'approvals' && pendingCount > 0 && (
                    <span className="tme-nav-pill">{pendingCount}</span>
                  )}
                  {item.key === 'compliance' && <span className="tme-nav-pill">1</span>}
                </button>
              ))}
            </div>
          ))}
        </div>

        <div className="tme-org-box">
          <div style={{ fontSize: 12.5, fontWeight: 600, color: '#fff' }}>Vikram Deshmukh</div>
          <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10.5, color: '#94a3b8', marginTop: 2 }}>
            ADMIN · GROUP 67A656
          </div>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="tme-main">
        <header className="tme-topbar">
          <div className="tme-crumbs">
            <span>TrackMarg</span>
            <span>/</span>
            <strong>{PAGE_TITLES[page]}</strong>
          </div>

          <label className="tme-search" aria-label="Search fleet, sites, clients">
            <Search size={14} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search machine, operator, client..."
            />
          </label>

          <div className="tme-top-actions">
            <button type="button" className="tme-icon-btn" onClick={() => navigate('/')} title="Back to Landing" aria-label="Back to Landing">
              <ArrowLeft size={15} />
            </button>
            <button type="button" className="tme-icon-btn" onClick={() => setDark((d) => !d)} title={dark ? 'Light Mode' : 'Dark Mode'} aria-label="Toggle theme">
              {dark ? <Sun size={15} /> : <Moon size={15} />}
            </button>
          </div>
        </header>

        {/* Mobile Page Tabs */}
        <nav className="tme-mobile-nav" aria-label="Sections">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.key}
              type="button"
              className={`tme-btn ${page === item.key ? 'primary' : ''}`}
              onClick={() => setPage(item.key)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <main className="tme-body">
          {/* ── OVERVIEW ── */}
          {page === 'overview' && (
            <div className="tme-view" key="overview">
              <div className="tme-page-head">
                <div>
                  <h1>Operations Overview</h1>
                  <p>Real-time fleet utilization, pending approvals, and receivables across active sites.</p>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="button" className="tme-btn" onClick={() => setPage('approvals')}>
                    Review Queue ({pendingCount})
                  </button>
                  <button type="button" className="tme-btn primary" onClick={() => setPage('invoices')}>
                    New GST Invoice
                  </button>
                </div>
              </div>

              <div className="tme-kpis">
                <div className="tme-kpi">
                  <div className="tme-kpi-lbl">Gross Revenue</div>
                  <div className="tme-kpi-val">{formatINR(totalRevenue)}</div>
                  <div className="tme-kpi-meta" style={{ color: 'var(--tme-green)' }}>
                    <span className="tme-live-dot" />
                    FY 2026–27 active
                  </div>
                </div>
                <div className="tme-kpi">
                  <div className="tme-kpi-lbl">Approved / Billed</div>
                  <div className="tme-kpi-val">{formatINR(collected)}</div>
                  <div className="tme-kpi-meta">{Math.round((collected / (totalRevenue || 1)) * 100)}% of total</div>
                </div>
                <div className="tme-kpi">
                  <div className="tme-kpi-lbl">Awaiting Approval</div>
                  <div className="tme-kpi-val">{formatINR(outstanding)}</div>
                  <div className="tme-kpi-meta">{pendingCount} shift log(s) pending</div>
                </div>
                <div className="tme-kpi">
                  <div className="tme-kpi-lbl">Active Fleet</div>
                  <div className="tme-kpi-val">{INITIAL_MACHINES.length} Units</div>
                  <div className="tme-kpi-meta">1 compliance renewal due</div>
                </div>
              </div>

              <div className="tme-grid-2">
                <section className="tme-panel">
                  <div className="tme-panel-head">
                    <h2>Revenue Trend (Last 6 Months)</h2>
                    <span className="tme-badge tms-soft tme-blue">INR</span>
                  </div>
                  <div className="tme-panel-body">
                    <svg viewBox="0 0 600 180" style={{ width: '100%', height: 185, display: 'block' }}>
                      <g stroke="var(--tme-border)" strokeWidth="1">
                        <line x1="0" y1="30" x2="600" y2="30" />
                        <line x1="0" y1="80" x2="600" y2="80" />
                        <line x1="0" y1="130" x2="600" y2="130" />
                        <line x1="0" y1="168" x2="600" y2="168" />
                      </g>
                      {[
                        { x: 40, h: 64, lbl: 'Jul' },
                        { x: 135, h: 92, lbl: 'Aug' },
                        { x: 230, h: 78, lbl: 'Sep' },
                        { x: 325, h: 118, lbl: 'Oct' },
                        { x: 420, h: 102, lbl: 'Nov' },
                        { x: 515, h: 134, lbl: 'Dec', hot: true },
                      ].map((b, bi) => (
                        <g key={b.lbl}>
                          <rect
                            className="tme-chart-bar"
                            style={{ animationDelay: `${bi * 65}ms` }}
                            x={b.x}
                            y={168 - b.h}
                            width="48"
                            height={b.h}
                            rx="4"
                            fill={b.hot ? '#d97706' : 'var(--tme-border-strong)'}
                          />
                          <text x={b.x + 24} y="180" textAnchor="middle" fontSize="11" fill="var(--tme-muted)">
                            {b.lbl}
                          </text>
                        </g>
                      ))}
                    </svg>
                  </div>
                </section>

                <section className="tme-panel">
                  <div className="tme-panel-head">
                    <h2>Action Required</h2>
                  </div>
                  <div className="tme-panel-body" style={{ display: 'grid', gap: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', border: '1px solid var(--tme-border)', borderRadius: 8 }}>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 13 }}>{pendingCount} Pending Shift Approvals</div>
                        <div style={{ fontSize: 12, color: 'var(--tme-muted)' }}>Awaiting rate verification before billing</div>
                      </div>
                      <button type="button" className="tme-btn" onClick={() => setPage('approvals')}>Open</button>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', border: '1px solid var(--tme-border)', borderRadius: 8 }}>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 13 }}>CAT 320D Insurance Renewal</div>
                        <div style={{ fontSize: 12, color: 'var(--tme-muted)' }}>Due in 18 days · #EX-04</div>
                      </div>
                      <button type="button" className="tme-btn" onClick={() => setPage('compliance')}>View</button>
                    </div>
                  </div>
                </section>
              </div>

              <section className="tme-panel">
                <div className="tme-panel-head">
                  <h2>Recent Shift &amp; Billing Ledger</h2>
                </div>
                <div className="tme-tbl-wrap">
                  <table className="tme-tbl">
                    <thead><tr><th>Date</th><th>Machine</th><th>Client / Site</th><th>Qty</th><th>Amount</th><th>Status</th></tr></thead>
                    <tbody>
                      {shifts.map((r) => (
                        <tr key={r.id}>
                          <td style={{ color: 'var(--tme-muted)' }}>{r.date}</td>
                          <td><strong>{r.machineCode}</strong> · {r.machineName}</td>
                          <td>{r.client}</td>
                          <td>{r.qty} {r.unit}</td>
                          <td><strong>{formatINR(r.qty * r.rate)}</strong></td>
                          <td><span className={`tme-badge ${badgeTone(r.status)}`}>{r.status}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          )}

          {/* ── FLEET ── */}
          {page === 'fleet' && (
            <div className="tme-view" key="fleet">
              <div className="tme-page-head">
                <div>
                  <h1>Machines &amp; Fleet</h1>
                  <p>Asset registry, assigned operators, hour meters, and compliance health.</p>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {(['All', 'Excavator', 'Backhoe', 'Tipper'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      className={`tme-btn ${fleetFilter === t ? 'primary' : ''}`}
                      onClick={() => setFleetFilter(t)}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <section className="tme-panel">
                <div className="tme-tbl-wrap">
                  <table className="tme-tbl">
                    <thead><tr><th>Asset Code</th><th>Machine</th><th>Type</th><th>Operator</th><th>Current Site</th><th>Engine Hrs</th><th>Health</th><th>Status</th></tr></thead>
                    <tbody>
                      {filteredMachines.map((m) => (
                        <tr key={m.id}>
                          <td><strong>{m.code}</strong></td>
                          <td>{m.name}</td>
                          <td>{m.type}</td>
                          <td>{m.operator}</td>
                          <td>{m.site}</td>
                          <td>{m.engineHoursTotal.toLocaleString()} h</td>
                          <td>
                            <span className="tme-bar"><i style={{ width: `${m.healthPct}%` }} /></span>
                            {m.healthPct}%
                          </td>
                          <td><span className={`tme-badge ${badgeTone(m.status)}`}>{m.status}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          )}

          {/* ── APPROVALS ── */}
          {page === 'approvals' && (
            <div className="tme-view" key="approvals">
              <div className="tme-page-head">
                <div>
                  <h1>Approvals Queue</h1>
                  <p>Verify operator-submitted shifts before locking them for GST invoicing.</p>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  {(['pending', 'approved', 'all'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      className={`tme-btn ${approvalFilter === f ? 'primary' : ''}`}
                      onClick={() => setApprovalFilter(f)}
                    >
                      {f === 'pending' ? `Pending (${pendingCount})` : f === 'approved' ? 'Approved' : 'All'}
                    </button>
                  ))}
                </div>
              </div>

              <section className="tme-panel">
                <div className="tme-tbl-wrap">
                  <table className="tme-tbl">
                    <thead><tr><th>Date</th><th>Machine</th><th>Operator</th><th>Client</th><th>Qty</th><th>Rate</th><th>Total</th><th>Action</th></tr></thead>
                    <tbody>
                      {filteredShifts.map((r) => (
                        <tr key={r.id}>
                          <td>{r.date}</td>
                          <td><strong>{r.machineCode}</strong> · {r.machineName}</td>
                          <td>{r.operator}</td>
                          <td>{r.client}</td>
                          <td>{r.qty} {r.unit}</td>
                          <td>{formatINR(r.rate)}</td>
                          <td><strong>{formatINR(r.qty * r.rate)}</strong></td>
                          <td>
                            {r.status === 'pending' ? (
                              <button type="button" className="tme-btn accent" onClick={() => approveShift(r.id)}>
                                <Check size={14} /> Approve
                              </button>
                            ) : (
                              <span className={`tme-badge ${badgeTone(r.status)}`}>{r.status}</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          )}

          {/* ── INVOICES & GST ── */}
          {page === 'invoices' && (
            <div className="tme-view" key="invoices">
              <div className="tme-page-head tme-no-print">
                <div>
                  <h1>Invoices &amp; GST Reports</h1>
                  <p>Generate compliant tax invoices from approved shifts, print to PDF, or send via WhatsApp.</p>
                </div>
              </div>

              <div className="tme-bill-grid">
                <section className="tme-panel tme-no-print">
                  <div className="tme-panel-head"><h2>Invoice Settings</h2></div>
                  <div className="tme-panel-body">
                    <label className="tme-field">
                      Client Account
                      <select value={selectedClient} onChange={(e) => setSelectedClient(e.target.value)}>
                        {clients.map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </label>
                    <label className="tme-field">
                      Supplier / Business Name
                      <input value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
                    </label>
                    <label className="tme-field">
                      GSTIN
                      <input value={gstin} onChange={(e) => setGstin(e.target.value)} />
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, marginBottom: 16, cursor: 'pointer' }}>
                      <input type="checkbox" checked={applyGst} onChange={(e) => setApplyGst(e.target.checked)} />
                      Include 18% GST (CGST 9% + SGST 9%)
                    </label>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      <button type="button" className="tme-btn primary" onClick={() => window.print()}>
                        <Printer size={14} /> Print / PDF
                      </button>
                      <button type="button" className="tme-btn" onClick={shareWhatsApp}>
                        <Share2 size={14} /> WhatsApp
                      </button>
                      <button type="button" className="tme-btn accent" disabled={!reportRows.length} onClick={markBilled}>
                        Mark Billed
                      </button>
                    </div>
                  </div>
                </section>

                <div className="tme-sheet">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '2px solid #111827', paddingBottom: 14, marginBottom: 16 }}>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: 18 }}>{companyName}</div>
                      <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: '#6b7280', marginTop: 2 }}>GSTIN: {gstin}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, fontWeight: 700, color: '#d97706' }}>TAX INVOICE</div>
                      <div style={{ fontSize: 12, color: '#4b5563' }}>#TM-2026-0412</div>
                    </div>
                  </div>

                  <div style={{ fontSize: 13, marginBottom: 14 }}>
                    <span style={{ color: '#6b7280' }}>Bill To: </span>
                    <strong>{selectedClient}</strong>
                  </div>

                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5, marginBottom: 16 }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid #d1d5db', textAlign: 'left', color: '#4b5563' }}>
                        <th style={{ padding: '8px 4px' }}>Description</th>
                        <th style={{ padding: '8px 4px' }}>Qty</th>
                        <th style={{ padding: '8px 4px' }}>Rate</th>
                        <th style={{ padding: '8px 4px', textAlign: 'right' }}>Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reportRows.length === 0 ? (
                        <tr><td colSpan={4} style={{ padding: 20, textAlign: 'center', color: '#6b7280' }}>No approved shifts for this client. Approve a shift first.</td></tr>
                      ) : (
                        reportRows.map((r) => (
                          <tr key={r.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                            <td style={{ padding: '10px 4px' }}><strong>{r.machineName}</strong> ({r.machineCode}) · {r.site}</td>
                            <td style={{ padding: '10px 4px' }}>{r.qty} {r.unit}</td>
                            <td style={{ padding: '10px 4px' }}>{formatINR(r.rate)}</td>
                            <td style={{ padding: '10px 4px', textAlign: 'right', fontWeight: 600 }}>{formatINR(r.qty * r.rate)}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>

                  <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: 12, display: 'grid', gap: 6, fontSize: 13 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Subtotal</span><strong>{formatINR(subtotal)}</strong></div>
                    {applyGst && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', color: '#4b5563' }}>
                        <span>CGST (9%) + SGST (9%)</span><span>{formatINR(gstAmount)}</span>
                      </div>
                    )}
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 17, fontWeight: 800, borderTop: '2px solid #111827', marginTop: 6, paddingTop: 10 }}>
                      <span>Total Payable</span><span>{formatINR(grandTotal)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── COMPLIANCE ── */}
          {page === 'compliance' && (
            <div className="tme-view" key="compliance">
              <div className="tme-page-head">
                <div>
                  <h1>Compliance &amp; Document Reminders</h1>
                  <p>RC, insurance, fitness, and permit status across every registered machine.</p>
                </div>
              </div>

              <section className="tme-panel">
                <div className="tme-tbl-wrap">
                  <table className="tme-tbl">
                    <thead><tr><th>Asset</th><th>Machine</th><th>Operator</th><th>RC / Fitness</th><th>Insurance</th><th>Action</th></tr></thead>
                    <tbody>
                      {INITIAL_MACHINES.map((m) => (
                        <tr key={m.id}>
                          <td><strong>{m.code}</strong></td>
                          <td>{m.name}</td>
                          <td>{m.operator}</td>
                          <td><span className="tme-badge tme-green">{m.rcStatus}</span></td>
                          <td><span className={`tme-badge ${badgeTone(m.insuranceStatus)}`}>{m.insuranceStatus}</span></td>
                          <td><button type="button" className="tme-btn" onClick={() => showToast(`Renewal reminder noted for ${m.code}.`)}>Remind</button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          )}
        </main>
      </div>

      {/* Native-style sticky mobile bottom navigation */}
      <nav className="tme-bottom-nav" aria-label="Mobile navigation">
        {[
          { key: 'overview' as PageKey, label: 'Overview', icon: <LayoutDashboard size={18} /> },
          { key: 'fleet' as PageKey, label: 'Fleet', icon: <Truck size={18} /> },
          { key: 'approvals' as PageKey, label: 'Approve', icon: <CheckSquare size={18} />, badge: pendingCount },
          { key: 'invoices' as PageKey, label: 'Bills', icon: <FileText size={18} /> },
          { key: 'compliance' as PageKey, label: 'Docs', icon: <AlertTriangle size={18} />, badge: 1 },
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            className={`tme-bnav-btn ${page === item.key ? 'active' : ''}`}
            onClick={() => {
              setPage(item.key);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            {item.icon}
            <span>{item.label}</span>
            {item.badge && item.badge > 0 ? <span className="tme-bnav-badge">{item.badge}</span> : null}
          </button>
        ))}
      </nav>

      {toast && <div className="tme-toast">{toast}</div>}
    </div>
  );
}
