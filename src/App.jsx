import { useState, useEffect, useRef } from "react";

// ── DESIGN TOKENS ─────────────────────────────────────────────────
const T = {
  night: "#0B0D16", panel: "#131520", card: "#1A1D2E",
  border: "rgba(255,255,255,0.08)",
  blue: "#00C2FF", blueDim: "rgba(0,194,255,0.10)",
  amber: "#FF6B35", amberDim: "rgba(255,107,53,0.10)",
  green: "#00E5A0", greenDim: "rgba(0,229,160,0.10)",
  red: "#FF4D6A", purple: "#8B5CF6",
  muted: "#7A849A", text: "#EEF2F7",
};

// ── GLOBAL STYLES (injected once at mount) ────────────────────────
const GCSS = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Barlow+Condensed:wght@700;800;900&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: #0B0D16; color: #EEF2F7; font-family: 'Inter', sans-serif; }
  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: #131520; }
  ::-webkit-scrollbar-thumb { background: #2A2D40; border-radius: 3px; }
  input, select, textarea {
    background: #1A1D2E;
    border: 1px solid rgba(255,255,255,0.08);
    color: #EEF2F7;
    border-radius: 8px;
    padding: 10px 14px;
    font-family: 'Inter', sans-serif;
    font-size: 14px;
    width: 100%;
    outline: none;
    transition: border-color .2s;
  }
  input:focus, select:focus, textarea:focus { border-color: #00C2FF; }
  input::placeholder, textarea::placeholder { color: #7A849A; }
  select option { background: #1A1D2E; }
  label {
    font-size: 12px; font-weight: 600; color: #7A849A;
    text-transform: uppercase; letter-spacing: .8px;
    display: block; margin-bottom: 6px;
  }
  @keyframes fadeIn { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
  @keyframes slideIn { from { opacity:0; transform:translateX(30px); } to { opacity:1; transform:translateX(0); } }
  @keyframes pulse { 0%,100% { opacity:1; transform:scale(1); } 50% { opacity:.5; transform:scale(1.2); } }
  @keyframes checkPop { 0% { transform:scale(0); } 60% { transform:scale(1.2); } 100% { transform:scale(1); } }
  @keyframes spin { to { transform:rotate(360deg); } }
`;

// ── STORAGE (localStorage — works in any browser/deployment) ──────
const DB = {
  _key: (key) => `autodrive:${key}`,

  get(key) {
    try {
      const raw = localStorage.getItem(DB._key(key));
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  },

  set(key, val) {
    try {
      localStorage.setItem(DB._key(key), JSON.stringify(val));
      return true;
    } catch { return false; }
  },

  del(key) {
    try { localStorage.removeItem(DB._key(key)); return true; }
    catch { return false; }
  },

  list(prefix) {
    try {
      const fullPrefix = DB._key(prefix);
      return Object.keys(localStorage)
        .filter(k => k.startsWith(fullPrefix))
        .map(k => k.slice("autodrive:".length)); // strip namespace, keep prefix
    } catch { return []; }
  },
};

// ── UTILS ─────────────────────────────────────────────────────────
const uid     = () => Math.random().toString(36).slice(2, 8).toUpperCase();
const nowISO  = () => new Date().toISOString();
const fmtDate = iso => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
const fmtTime = iso => new Date(iso).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
const today   = () => new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

// ── BASE COMPONENTS ───────────────────────────────────────────────
function Btn({ children, variant = "primary", onClick, disabled, style = {}, size = "md" }) {
  const pad = size === "sm" ? "6px 14px" : size === "lg" ? "14px 28px" : "10px 20px";
  const fs  = size === "sm" ? 12 : size === "lg" ? 15 : 14;
  const base = {
    padding: pad, fontSize: fs, fontWeight: 700, borderRadius: 9,
    cursor: disabled ? "not-allowed" : "pointer", border: "none",
    transition: "all .18s", display: "inline-flex", alignItems: "center",
    gap: 7, fontFamily: "'Inter', sans-serif", opacity: disabled ? 0.45 : 1,
    whiteSpace: "nowrap", ...style,
  };
  const v = {
    primary:   { background: T.blue,   color: T.night },
    secondary: { background: "transparent", border: `1px solid ${T.border}`, color: T.text },
    danger:    { background: T.red,    color: "#fff" },
    ghost:     { background: T.blueDim, color: T.blue, border: `1px solid rgba(0,194,255,.2)` },
    success:   { background: T.green,  color: T.night },
    amber:     { background: T.amber,  color: "#fff" },
    purple:    { background: T.purple, color: "#fff" },
  };
  return <button style={{ ...base, ...v[variant] }} onClick={onClick} disabled={disabled}>{children}</button>;
}

function Card({ children, style = {}, glow }) {
  return (
    <div style={{
      background: T.card, border: `1px solid ${glow ? T.blue : T.border}`,
      borderRadius: 14, padding: 24,
      boxShadow: glow ? "0 0 24px rgba(0,194,255,.10)" : "none",
      animation: "fadeIn .3s ease", ...style,
    }}>{children}</div>
  );
}

function Badge({ children, color = T.blue }) {
  return (
    <span style={{
      background: color + "18", color, border: `1px solid ${color}28`,
      fontSize: 11, fontWeight: 700, padding: "3px 9px", borderRadius: 100,
      textTransform: "uppercase", letterSpacing: 0.6, whiteSpace: "nowrap",
    }}>{children}</span>
  );
}

function Toast({ msg, type = "success", onDone }) {
  useEffect(() => { const t = setTimeout(onDone, 3200); return () => clearTimeout(t); }, []);
  return (
    <div style={{
      position: "fixed", bottom: 28, right: 28, zIndex: 9999,
      background: type === "error" ? T.red : T.green,
      color: T.night, padding: "13px 22px", borderRadius: 12,
      fontWeight: 700, fontSize: 14, boxShadow: "0 8px 32px rgba(0,0,0,.4)",
      animation: "fadeIn .3s ease", display: "flex", alignItems: "center",
      gap: 10, maxWidth: 360,
    }}>{type === "success" ? "✓" : "✗"} {msg}</div>
  );
}

function StepBar({ steps, current }) {
  return (
    <div style={{ display: "flex", alignItems: "center", marginBottom: 28, overflowX: "auto", paddingBottom: 4 }}>
      {steps.map((s, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", flex: i < steps.length - 1 ? 1 : "none", minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
            <div style={{
              width: 28, height: 28, borderRadius: "50%",
              display: "flex", alignItems: "center", justifyContent: "center",
              background: i < current ? T.green : i === current ? T.blue : T.card,
              border: `2px solid ${i < current ? T.green : i === current ? T.blue : T.border}`,
              fontSize: 11, fontWeight: 800,
              color: i < current ? T.night : i === current ? T.night : T.muted,
              transition: "all .3s", flexShrink: 0,
            }}>{i < current ? "✓" : i + 1}</div>
            <span style={{ fontSize: 13, fontWeight: i === current ? 700 : 400, color: i === current ? T.text : T.muted, whiteSpace: "nowrap" }}>{s}</span>
          </div>
          {i < steps.length - 1 && (
            <div style={{ flex: 1, height: 2, margin: "0 10px", background: i < current ? T.green : T.border, minWidth: 16, transition: "background .4s" }} />
          )}
        </div>
      ))}
    </div>
  );
}

function Field({ label, children, style = {} }) {
  return <div style={{ marginBottom: 16, ...style }}><label>{label}</label>{children}</div>;
}

function SaveIndicator({ saving, saved }) {
  if (!saving && !saved) return null;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: saving ? T.amber : T.green, fontWeight: 600 }}>
      {saving ? "⏳ Saving…" : "✓ Saved"}
    </div>
  );
}

// ── DATA VAULT ────────────────────────────────────────────────────
function DataVault({ onClose }) {
  const [tab, setTab]         = useState("shops");
  const [data, setData]       = useState({ shops: [], jobs: [], inspections: [], invoices: [] });
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [toast, setToast]     = useState(null);

  useEffect(() => { loadAll(); }, []);

  function loadAll() {
    setLoading(true);
    try {
      const load = (prefix) => DB.list(prefix).map(k => DB.get(k)).filter(Boolean);
      setData({
        shops:       load("shop:"),
        jobs:        load("job:"),
        inspections: load("inspection:"),
        invoices:    load("invoice:"),
      });
    } catch (e) { console.error(e); }
    setLoading(false);
  }

  function exportJSON(subset) {
    const payload = subset ? { [tab]: data[tab] } : data;
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `autodrive-${subset ? tab : "all"}-${Date.now()}.json`;
    a.click(); URL.revokeObjectURL(url);
    setToast("JSON downloaded!");
  }

  function deleteRecord(collection, id) {
    DB.del(`${collection.slice(0, -1)}:${id}`);
    loadAll(); setSelected(null);
    setToast(`${collection.slice(0, -1)} deleted`);
  }

  const tabs = [
    { id: "shops",       label: "🏪 Shops" },
    { id: "jobs",        label: "🔧 Jobs" },
    { id: "inspections", label: "🔍 Inspections" },
    { id: "invoices",    label: "🧾 Invoices" },
  ];
  const rows  = data[tab] || [];
  const total = data.shops.length + data.jobs.length + data.inspections.length + data.invoices.length;

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 500, background: "rgba(0,0,0,0.78)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      {toast && <Toast msg={toast} onDone={() => setToast(null)} />}
      <div style={{ background: T.panel, border: `1px solid ${T.border}`, borderRadius: 18, width: "100%", maxWidth: 900, maxHeight: "90vh", display: "flex", flexDirection: "column", animation: "fadeIn .25s ease" }}>

        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 24px", borderBottom: `1px solid ${T.border}` }}>
          <div>
            <div style={{ fontFamily: "'Barlow Condensed'", fontSize: 24, fontWeight: 900 }}>🗄 Data Vault</div>
            <div style={{ color: T.muted, fontSize: 13, marginTop: 2 }}>{total} records saved · persists via localStorage</div>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <Btn variant="ghost" size="sm" onClick={() => exportJSON(true)}>⬇ Export {tab}</Btn>
            <Btn variant="secondary" size="sm" onClick={() => exportJSON(false)}>⬇ All JSON</Btn>
            <button onClick={onClose} style={{ background: "none", border: "none", color: T.muted, fontSize: 22, cursor: "pointer", lineHeight: 1 }}>×</button>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", padding: "0 24px", borderBottom: `1px solid ${T.border}` }}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => { setTab(t.id); setSelected(null); }} style={{ padding: "12px 16px", background: "none", border: "none", borderBottom: `2px solid ${tab === t.id ? T.blue : "transparent"}`, color: tab === t.id ? T.blue : T.muted, fontWeight: 700, fontSize: 13, cursor: "pointer", display: "flex", alignItems: "center", gap: 7, fontFamily: "inherit" }}>
              {t.label}
              <span style={{ background: (data[t.id]?.length) > 0 ? T.blueDim : T.card, color: (data[t.id]?.length) > 0 ? T.blue : T.muted, fontSize: 11, fontWeight: 800, padding: "1px 7px", borderRadius: 100 }}>{data[t.id]?.length || 0}</span>
            </button>
          ))}
        </div>

        {/* Body */}
        <div style={{ flex: 1, overflow: "hidden", display: "flex", minHeight: 0 }}>
          {/* List */}
          <div style={{ width: 280, borderRight: `1px solid ${T.border}`, overflowY: "auto", flexShrink: 0 }}>
            {loading ? (
              <div style={{ padding: 40, textAlign: "center" }}>
                <div style={{ width: 28, height: 28, border: `3px solid ${T.border}`, borderTopColor: T.blue, borderRadius: "50%", animation: "spin .8s linear infinite", margin: "0 auto" }} />
              </div>
            ) : rows.length === 0 ? (
              <div style={{ padding: 32, textAlign: "center", color: T.muted }}>
                <div style={{ fontSize: 32, marginBottom: 10 }}>📭</div>No {tab} saved yet
              </div>
            ) : rows.map((r, i) => {
              const title = tab === "shops" ? r.name : tab === "jobs" ? r.customer : tab === "inspections" ? (r.jobCustomer || "Inspection") : (r.customer || "Invoice");
              const sub   = tab === "shops" ? r.type?.replace("_", " ") : tab === "jobs" ? `${r.year} ${r.make} ${r.model}` : tab === "inspections" ? `${Object.keys(r.results || {}).length} items` : `$${r.total?.toFixed(2) || "0.00"}`;
              const sel   = selected?.id === r.id;
              return (
                <div key={r.id || i} onClick={() => setSelected(r)} style={{ padding: "14px 18px", cursor: "pointer", borderBottom: `1px solid ${T.border}`, background: sel ? T.blueDim : "transparent", borderLeft: `3px solid ${sel ? T.blue : "transparent"}`, transition: "all .15s" }}>
                  <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 3 }}>{title}</div>
                  <div style={{ color: T.muted, fontSize: 12 }}>{sub}</div>
                  {r.createdAt && <div style={{ color: T.muted, fontSize: 11, marginTop: 4 }}>{fmtDate(r.createdAt)} · {fmtTime(r.createdAt)}</div>}
                </div>
              );
            })}
          </div>

          {/* JSON Detail */}
          <div style={{ flex: 1, overflowY: "auto", padding: 20 }}>
            {!selected ? (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", color: T.muted }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>👈</div>Select a record to view its JSON
              </div>
            ) : (
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                  <Badge color={T.blue}>ID: {selected.id}</Badge>
                  <Btn variant="danger" size="sm" onClick={() => deleteRecord(tab, selected.id)}>🗑 Delete</Btn>
                </div>
                <pre style={{ background: T.night, border: `1px solid ${T.border}`, borderRadius: 10, padding: 16, fontSize: 12, color: "#7DF9AA", overflowX: "auto", lineHeight: 1.7, fontFamily: "monospace", whiteSpace: "pre-wrap", wordBreak: "break-all" }}>
                  {JSON.stringify(selected, null, 2)}
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── WORKFLOW 1: CREATE SHOP ───────────────────────────────────────
function WorkflowCreateShop({ onComplete }) {
  const [step, setStep]     = useState(0);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved]   = useState(false);
  const [done, setDone]     = useState(false);
  const [shop, setShop]     = useState({
    name: "", type: "auto_repair", phone: "", email: "",
    address: "", city: "", state: "", zip: "",
    openTime: "08:00", closeTime: "18:00",
    days: ["Mon", "Tue", "Wed", "Thu", "Fri"],
    currency: "USD", tax: "8.5", logo: "🔧",
  });

  const upd   = (k, v) => setShop(p => ({ ...p, [k]: v }));
  const days  = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const icons = ["🔧", "🚗", "⚙️", "🛞", "🏎️", "🚐", "🔩"];
  const steps = ["Shop Info", "Hours & Days", "Settings", "Review"];
  const canNext = [
    shop.name && shop.type && shop.phone && shop.email,
    shop.openTime && shop.closeTime && shop.days.length,
    shop.tax !== "", true,
  ];

  function handleCreate() {
    setSaving(true);
    const record = { ...shop, id: uid(), createdAt: nowISO() };
    DB.set(`shop:${record.id}`, record);
    setSaving(false); setSaved(true);
    setTimeout(() => setDone(true), 500);
    onComplete(record);
  }

  if (done) return (
    <div style={{ textAlign: "center", padding: "60px 0", animation: "fadeIn .4s ease" }}>
      <div style={{ fontSize: 72, marginBottom: 16, animation: "checkPop .5s ease" }}>{shop.logo}</div>
      <div style={{ fontFamily: "'Barlow Condensed'", fontSize: 48, fontWeight: 900, color: T.blue, marginBottom: 10 }}>{shop.name}</div>
      <Badge color={T.green}>✓ Saved to localStorage</Badge>
      <p style={{ color: T.muted, marginTop: 20, fontSize: 15 }}>Open Data Vault to view or export your shop JSON.</p>
    </div>
  );

  return (
    <div>
      <StepBar steps={steps} current={step} />
      <Card>
        {step === 0 && (
          <div style={{ animation: "slideIn .3s ease" }}>
            <div style={{ marginBottom: 20 }}>
              <label>Shop Icon</label>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                {icons.map(ic => (
                  <div key={ic} onClick={() => upd("logo", ic)} style={{ width: 46, height: 46, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, cursor: "pointer", border: `2px solid ${shop.logo === ic ? T.blue : T.border}`, background: shop.logo === ic ? T.blueDim : T.night, transition: "all .2s" }}>{ic}</div>
                ))}
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <Field label="Shop Name *"><input value={shop.name} onChange={e => upd("name", e.target.value)} placeholder="Mike's Auto Repair" /></Field>
              <Field label="Shop Type *">
                <select value={shop.type} onChange={e => upd("type", e.target.value)}>
                  <option value="auto_repair">Auto Repair</option>
                  <option value="tire_shop">Tire Shop</option>
                  <option value="detailing">Detailing & Wrap</option>
                  <option value="motorcycle">Motorcycle Repair</option>
                  <option value="rv">RV Repair</option>
                </select>
              </Field>
              <Field label="Phone *"><input value={shop.phone} onChange={e => upd("phone", e.target.value)} placeholder="+1 (555) 000-0000" /></Field>
              <Field label="Email *"><input value={shop.email} onChange={e => upd("email", e.target.value)} placeholder="shop@example.com" /></Field>
              <Field label="Street Address"><input value={shop.address} onChange={e => upd("address", e.target.value)} placeholder="123 Main St" /></Field>
              <Field label="City"><input value={shop.city} onChange={e => upd("city", e.target.value)} placeholder="Chicago" /></Field>
              <Field label="State"><input value={shop.state} onChange={e => upd("state", e.target.value)} placeholder="IL" /></Field>
              <Field label="ZIP"><input value={shop.zip} onChange={e => upd("zip", e.target.value)} placeholder="60601" /></Field>
            </div>
          </div>
        )}

        {step === 1 && (
          <div style={{ animation: "slideIn .3s ease" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 20 }}>
              <Field label="Opening Time"><input type="time" value={shop.openTime} onChange={e => upd("openTime", e.target.value)} /></Field>
              <Field label="Closing Time"><input type="time" value={shop.closeTime} onChange={e => upd("closeTime", e.target.value)} /></Field>
            </div>
            <label>Working Days</label>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 8 }}>
              {days.map(d => {
                const active = shop.days.includes(d);
                return <div key={d} onClick={() => upd("days", active ? shop.days.filter(x => x !== d) : [...shop.days, d])} style={{ padding: "8px 18px", borderRadius: 8, cursor: "pointer", fontWeight: 700, fontSize: 13, border: `2px solid ${active ? T.blue : T.border}`, background: active ? T.blueDim : "transparent", color: active ? T.blue : T.muted, transition: "all .2s" }}>{d}</div>;
              })}
            </div>
          </div>
        )}

        {step === 2 && (
          <div style={{ animation: "slideIn .3s ease" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <Field label="Currency">
                <select value={shop.currency} onChange={e => upd("currency", e.target.value)}>
                  <option value="USD">USD — US Dollar</option>
                  <option value="EUR">EUR — Euro</option>
                  <option value="GBP">GBP — British Pound</option>
                  <option value="CAD">CAD — Canadian Dollar</option>
                  <option value="INR">INR — Indian Rupee</option>
                </select>
              </Field>
              <Field label="Tax Rate (%)"><input type="number" value={shop.tax} onChange={e => upd("tax", e.target.value)} step="0.1" min="0" max="30" /></Field>
            </div>
            <div style={{ background: T.night, borderRadius: 10, padding: 16, marginTop: 8 }}>
              <div style={{ fontSize: 13, color: T.muted, marginBottom: 6 }}>Preview on $200 service</div>
              <div style={{ fontFamily: "'Barlow Condensed'", fontSize: 28, fontWeight: 900, color: T.green }}>${(200 * (1 + parseFloat(shop.tax || 0) / 100)).toFixed(2)} total</div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div style={{ animation: "slideIn .3s ease" }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: T.muted, textTransform: "uppercase", letterSpacing: 1, marginBottom: 14 }}>Review before saving</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {[["Shop Name", shop.name], ["Type", shop.type.replace("_", " ")], ["Phone", shop.phone], ["Email", shop.email], ["Address", `${shop.address}, ${shop.city}`], ["Hours", `${shop.openTime} – ${shop.closeTime}`], ["Working Days", shop.days.join(", ")], ["Tax Rate", `${shop.tax}%`]].map(([k, v]) => (
                <div key={k} style={{ background: T.night, borderRadius: 8, padding: 12 }}>
                  <div style={{ fontSize: 11, color: T.muted, marginBottom: 3, textTransform: "uppercase", letterSpacing: 0.6 }}>{k}</div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{v || "—"}</div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 14, padding: "10px 14px", background: T.blueDim, borderRadius: 8, fontSize: 13, color: T.blue, border: "1px solid rgba(0,194,255,.2)" }}>
              💾 Saved to localStorage — persists across page reloads & exports as JSON
            </div>
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 24 }}>
          <Btn variant="secondary" onClick={() => setStep(s => s - 1)} disabled={step === 0}>← Back</Btn>
          <SaveIndicator saving={saving} saved={saved} />
          {step < 3
            ? <Btn onClick={() => canNext[step] && setStep(s => s + 1)} disabled={!canNext[step]}>Continue →</Btn>
            : <Btn variant="success" onClick={handleCreate} disabled={saving}>🚀 {saving ? "Saving…" : "Create & Save Shop"}</Btn>
          }
        </div>
      </Card>
    </div>
  );
}

// ── WORKFLOW 2: ADD JOB ───────────────────────────────────────────
function WorkflowAddJob({ shop, onComplete }) {
  const [step, setStep]     = useState(0);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved]   = useState(false);
  const [done, setDone]     = useState(false);
  const [job, setJob]       = useState({
    customer: "", phone: "", email: "", year: "", make: "", model: "",
    plate: "", mileage: "", services: [], note: "", tech: "",
    priority: "normal", scheduled: "",
  });

  const upd = (k, v) => setJob(p => ({ ...p, [k]: v }));
  const svcList = [
    { id: "oil",     label: "Oil Change",           price: 49,  tag: "Routine" },
    { id: "brake",   label: "Brake Service",         price: 180, tag: "Safety" },
    { id: "tires",   label: "Tire Rotation",         price: 80,  tag: "Routine" },
    { id: "engine",  label: "Engine Diagnostics",    price: 120, tag: "Diagnostic" },
    { id: "ac",      label: "A/C Service",           price: 95,  tag: "Comfort" },
    { id: "battery", label: "Battery Check/Replace", price: 60,  tag: "Electrical" },
    { id: "align",   label: "Wheel Alignment",       price: 90,  tag: "Routine" },
    { id: "trans",   label: "Transmission Service",  price: 200, tag: "Major" },
    { id: "coolant", label: "Coolant Flush",         price: 70,  tag: "Routine" },
    { id: "custom",  label: "Custom Service",        price: 0,   tag: "Other" },
  ];

  const toggleSvc    = id => upd("services", job.services.includes(id) ? job.services.filter(x => x !== id) : [...job.services, id]);
  const totalPrice   = job.services.reduce((s, id) => s + (svcList.find(x => x.id === id)?.price || 0), 0);
  const steps        = ["Customer", "Vehicle", "Services", "Assign"];
  const canNext      = [job.customer && job.phone, job.make && job.model && job.year, job.services.length > 0, true];
  const roNum        = useRef(`RO-${uid()}`).current;

  function handleCreate() {
    setSaving(true);
    const record = { ...job, roNum, totalPrice, id: uid(), shopId: shop?.id, shopName: shop?.name, createdAt: nowISO(), status: "waiting" };
    DB.set(`job:${record.id}`, record);
    setSaving(false); setSaved(true);
    setTimeout(() => { setDone(true); onComplete(record); }, 500);
  }

  if (done) return (
    <div style={{ textAlign: "center", padding: "60px 0", animation: "fadeIn .4s ease" }}>
      <div style={{ fontSize: 56, marginBottom: 16 }}>🔧</div>
      <div style={{ fontFamily: "'Barlow Condensed'", fontSize: 42, fontWeight: 900, color: T.blue, marginBottom: 8 }}>Job Saved!</div>
      <Badge color={T.amber}>{roNum}</Badge>
      <div style={{ color: T.muted, margin: "14px 0 6px" }}>{job.customer} · {job.year} {job.make} {job.model}</div>
      <div style={{ color: T.green, fontWeight: 700, fontSize: 18, marginBottom: 12 }}>{job.services.length} service(s) · Est. ${totalPrice}</div>
      <Badge color={T.green}>✓ Saved to Storage</Badge>
    </div>
  );

  return (
    <div>
      <StepBar steps={steps} current={step} />
      <Card>
        {step === 0 && (
          <div style={{ animation: "slideIn .3s ease" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <Field label="Customer Name *"><input value={job.customer} onChange={e => upd("customer", e.target.value)} placeholder="Full name" /></Field>
              <Field label="Phone *"><input value={job.phone} onChange={e => upd("phone", e.target.value)} placeholder="+1 (555) 000-0000" /></Field>
              <Field label="Email"><input value={job.email} onChange={e => upd("email", e.target.value)} placeholder="customer@email.com" /></Field>
              <Field label="Priority">
                <select value={job.priority} onChange={e => upd("priority", e.target.value)}>
                  <option value="low">Low</option>
                  <option value="normal">Normal</option>
                  <option value="high">High</option>
                  <option value="urgent">🚨 Urgent</option>
                </select>
              </Field>
            </div>
          </div>
        )}

        {step === 1 && (
          <div style={{ animation: "slideIn .3s ease" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14, marginBottom: 14 }}>
              <Field label="Year *"><input value={job.year} onChange={e => upd("year", e.target.value)} placeholder="2020" maxLength="4" /></Field>
              <Field label="Make *"><input value={job.make} onChange={e => upd("make", e.target.value)} placeholder="Toyota" /></Field>
              <Field label="Model *"><input value={job.model} onChange={e => upd("model", e.target.value)} placeholder="Camry" /></Field>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <Field label="License Plate"><input value={job.plate} onChange={e => upd("plate", e.target.value)} placeholder="ABC-1234" /></Field>
              <Field label="Mileage"><input value={job.mileage} onChange={e => upd("mileage", e.target.value)} placeholder="48,000" /></Field>
            </div>
          </div>
        )}

        {step === 2 && (
          <div style={{ animation: "slideIn .3s ease" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 14 }}>
              {svcList.map(s => {
                const active = job.services.includes(s.id);
                return (
                  <div key={s.id} onClick={() => toggleSvc(s.id)} style={{ border: `2px solid ${active ? T.blue : T.border}`, borderRadius: 10, padding: "12px 14px", cursor: "pointer", background: active ? T.blueDim : "transparent", transition: "all .2s", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14, color: active ? T.blue : T.text }}>{s.label}</div>
                      <div style={{ fontSize: 11, color: T.muted, marginTop: 2 }}>{s.tag}</div>
                    </div>
                    <div style={{ fontWeight: 800, color: active ? T.green : T.muted, fontSize: 15 }}>{s.price ? `$${s.price}` : "Custom"}</div>
                  </div>
                );
              })}
            </div>
            {job.services.length > 0 && (
              <div style={{ background: T.night, borderRadius: 10, padding: "12px 16px", display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
                <span style={{ color: T.muted }}>Estimated total</span>
                <span style={{ fontFamily: "'Barlow Condensed'", fontSize: 24, fontWeight: 900, color: T.green }}>${totalPrice}</span>
              </div>
            )}
            <Field label="Customer Notes">
              <textarea value={job.note} onChange={e => upd("note", e.target.value)} rows={3} placeholder="Any specific concerns…" style={{ resize: "vertical" }} />
            </Field>
          </div>
        )}

        {step === 3 && (
          <div style={{ animation: "slideIn .3s ease" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
              <Field label="Assign Technician">
                <select value={job.tech} onChange={e => upd("tech", e.target.value)}>
                  <option value="">Unassigned</option>
                  <option value="Alex R.">Alex R. — Senior Tech</option>
                  <option value="Jordan M.">Jordan M. — Tech II</option>
                  <option value="Sam K.">Sam K. — Tech I</option>
                </select>
              </Field>
              <Field label="Scheduled Date/Time">
                <input type="datetime-local" value={job.scheduled} onChange={e => upd("scheduled", e.target.value)} />
              </Field>
            </div>
            <div style={{ background: T.night, borderRadius: 10, padding: 16, marginBottom: 14 }}>
              <div style={{ fontSize: 12, color: T.muted, marginBottom: 10, textTransform: "uppercase", letterSpacing: 1, fontWeight: 700 }}>Summary</div>
              <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
                {[["Customer", job.customer], ["Vehicle", `${job.year} ${job.make} ${job.model}`], ["Services", `${job.services.length} selected`], ["Est. Total", `$${totalPrice}`]].map(([k, v]) => (
                  <div key={k}><div style={{ fontSize: 11, color: T.muted }}>{k}</div><div style={{ fontWeight: 700 }}>{v}</div></div>
                ))}
              </div>
            </div>
            <div style={{ padding: "10px 14px", background: T.blueDim, borderRadius: 8, fontSize: 13, color: T.blue, border: "1px solid rgba(0,194,255,.2)" }}>
              💾 Job will be saved with Repair Order #{roNum}
            </div>
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 24 }}>
          <Btn variant="secondary" onClick={() => setStep(s => s - 1)} disabled={step === 0}>← Back</Btn>
          <SaveIndicator saving={saving} saved={saved} />
          {step < 3
            ? <Btn onClick={() => canNext[step] && setStep(s => s + 1)} disabled={!canNext[step]}>Continue →</Btn>
            : <Btn variant="amber" onClick={handleCreate} disabled={saving}>🔧 {saving ? "Saving…" : "Create & Save Job"}</Btn>
          }
        </div>
      </Card>
    </div>
  );
}

// ── WORKFLOW 3: WORK & INSPECT ────────────────────────────────────
function WorkflowInspect({ job, onComplete }) {
  const items = [
    { id: "tires",   label: "Tire Tread & Pressure", icon: "🛞" },
    { id: "brakes",  label: "Brake Pads & Rotors",   icon: "🔴" },
    { id: "fluids",  label: "Fluid Levels",           icon: "💧" },
    { id: "battery", label: "Battery & Charging",     icon: "⚡" },
    { id: "belts",   label: "Belts & Hoses",          icon: "🔗" },
    { id: "lights",  label: "Lights & Signals",       icon: "💡" },
    { id: "ac",      label: "A/C & Heating",          icon: "❄️" },
    { id: "engine",  label: "Engine & Oil",           icon: "🔧" },
    { id: "exhaust", label: "Exhaust System",         icon: "💨" },
    { id: "wipers",  label: "Wipers & Visibility",    icon: "🌧️" },
  ];

  const [results, setResults] = useState({});
  const [notes, setNotes]     = useState({});
  const [timer, setTimer]     = useState(0);
  const [running, setRunning] = useState(false);
  const [saving, setSaving]   = useState(false);
  const [sent, setSent]       = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    if (running) timerRef.current = setInterval(() => setTimer(t => t + 1), 1000);
    else clearInterval(timerRef.current);
    return () => clearInterval(timerRef.current);
  }, [running]);

  const fmt    = s => `${String(Math.floor(s / 3600)).padStart(2, "0")}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  const setR   = (id, v) => setResults(p => ({ ...p, [id]: v }));
  const setN   = (id, v) => setNotes(p => ({ ...p, [id]: v }));
  const allDone = items.every(i => results[i.id]);
  const issues  = items.filter(i => results[i.id] === "bad").length;
  const warnings = items.filter(i => results[i.id] === "warn").length;
  const good    = items.filter(i => results[i.id] === "good").length;
  const col     = v => ({ good: T.green, warn: T.amber, bad: T.red }[v] || T.border);

  function handleSend() {
    setSaving(true);
    const record = {
      id: uid(), jobId: job?.id, jobRoNum: job?.roNum, jobCustomer: job?.customer,
      vehicle: `${job?.year || ""} ${job?.make || ""} ${job?.model || ""}`.trim(),
      results, notes, timerSeconds: timer, good, warnings, issues, createdAt: nowISO(),
    };
    DB.set(`inspection:${record.id}`, record);
    if (job?.id) {
      const j = DB.get(`job:${job.id}`);
      if (j) DB.set(`job:${job.id}`, { ...j, status: "inspected", updatedAt: nowISO() });
    }
    setSaving(false); setSent(true); onComplete(record);
  }

  if (sent) return (
    <div style={{ textAlign: "center", padding: "60px 0", animation: "fadeIn .4s ease" }}>
      <div style={{ fontSize: 56, marginBottom: 16 }}>📋</div>
      <div style={{ fontFamily: "'Barlow Condensed'", fontSize: 42, fontWeight: 900, color: T.green, marginBottom: 12 }}>Inspection Saved!</div>
      <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap", marginBottom: 20 }}>
        {[{ label: "Good", count: good, color: T.green }, { label: "Attention", count: warnings, color: T.amber }, { label: "Issues", count: issues, color: T.red }].map(x => (
          <div key={x.label} style={{ background: x.color + "15", border: `1px solid ${x.color}30`, borderRadius: 10, padding: "14px 22px", textAlign: "center" }}>
            <div style={{ fontFamily: "'Barlow Condensed'", fontSize: 36, fontWeight: 900, color: x.color }}>{x.count}</div>
            <div style={{ fontSize: 13, color: T.muted }}>{x.label}</div>
          </div>
        ))}
      </div>
      <Badge color={T.green}>✓ Saved to Storage</Badge>
    </div>
  );

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20, background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, padding: "14px 20px" }}>
        <div>
          <div style={{ fontSize: 11, color: T.muted, textTransform: "uppercase", letterSpacing: 1, fontWeight: 700 }}>Job Timer — {job?.roNum || "RO-DEMO"}</div>
          <div style={{ fontFamily: "'Barlow Condensed'", fontSize: 36, fontWeight: 900, color: running ? T.blue : T.text, letterSpacing: 2 }}>{fmt(timer)}</div>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <Btn variant={running ? "secondary" : "primary"} onClick={() => setRunning(r => !r)}>{running ? "⏸ Pause" : "▶ Start Timer"}</Btn>
          {timer > 0 && <Btn variant="secondary" onClick={() => { setTimer(0); setRunning(false); }}>Reset</Btn>}
        </div>
      </div>

      <div style={{ display: "grid", gap: 10 }}>
        {items.map(item => (
          <div key={item.id} style={{ background: T.card, border: `1px solid ${results[item.id] ? col(results[item.id]) + "40" : T.border}`, borderRadius: 12, padding: "14px 18px", transition: "border-color .2s" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontSize: 22 }}>{item.icon}</span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{item.label}</div>
                  {results[item.id] && <div style={{ fontSize: 12, color: col(results[item.id]), fontWeight: 700 }}>{results[item.id] === "good" ? "✓ Good" : results[item.id] === "warn" ? "⚠ Attention" : "✗ Needs Fix"}</div>}
                </div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                {["good", "warn", "bad"].map(v => (
                  <button key={v} onClick={() => setR(item.id, results[item.id] === v ? undefined : v)} style={{ padding: "7px 14px", borderRadius: 8, border: `2px solid ${results[item.id] === v ? col(v) : T.border}`, background: results[item.id] === v ? col(v) + "20" : "transparent", color: results[item.id] === v ? col(v) : T.muted, cursor: "pointer", fontWeight: 700, fontSize: 12, transition: "all .18s" }}>
                    {v === "good" ? "✓" : v === "warn" ? "⚠" : "✗"}
                  </button>
                ))}
              </div>
            </div>
            {results[item.id] && results[item.id] !== "good" && (
              <div style={{ marginTop: 10 }}>
                <input value={notes[item.id] || ""} onChange={e => setN(item.id, e.target.value)} placeholder={`Note for ${item.label.toLowerCase()}…`} style={{ fontSize: 13, padding: "8px 12px", background: T.night }} />
              </div>
            )}
          </div>
        ))}
      </div>

      {allDone ? (
        <div style={{ marginTop: 20, background: T.night, borderRadius: 12, padding: 20, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", gap: 20 }}>
            <span style={{ color: T.green, fontWeight: 700 }}>✓ {good} Good</span>
            <span style={{ color: T.amber, fontWeight: 700 }}>⚠ {warnings} Attention</span>
            <span style={{ color: T.red, fontWeight: 700 }}>✗ {issues} Issues</span>
          </div>
          <Btn variant="success" onClick={handleSend} disabled={saving}>{saving ? "Saving…" : "📤 Save & Send Report →"}</Btn>
        </div>
      ) : (
        <div style={{ marginTop: 16, color: T.muted, fontSize: 13, textAlign: "center" }}>
          {items.filter(i => results[i.id]).length} / {items.length} items inspected
        </div>
      )}
    </div>
  );
}

// ── WORKFLOW 4: INVOICE ───────────────────────────────────────────
function WorkflowInvoice({ job, shop }) {
  const [lines, setLines] = useState(() => {
    const base = [{ desc: "Labor — Diagnostic & Assessment", qty: 1, rate: 85, type: "labor" }];
    if (job?.services?.includes("oil"))   base.push({ desc: "Oil & Filter Change",    qty: 1, rate: 49,  type: "service" });
    if (job?.services?.includes("brake")) base.push({ desc: "Brake Pad Replacement",  qty: 1, rate: 180, type: "service" });
    if (job?.services?.includes("tires")) base.push({ desc: "Tire Rotation",          qty: 4, rate: 20,  type: "parts" });
    if (job?.services?.includes("ac"))    base.push({ desc: "A/C Recharge",           qty: 1, rate: 95,  type: "service" });
    if (base.length === 1) base.push({ desc: "General Service", qty: 1, rate: 120, type: "service" });
    return base;
  });
  const [discount, setDiscount] = useState(0);
  const [notes, setNotes]       = useState("Thank you for choosing AutoDrive. Return within 3,000 miles for your next service.");
  const [paid, setPaid]         = useState(false);
  const [saving, setSaving]     = useState(false);
  const [savedId, setSavedId]   = useState(null);
  const [toast, setToast]       = useState(null);
  const invNum = useRef(`INV-${uid()}`).current;

  const tax      = parseFloat(shop?.tax || 8.5) / 100;
  const subtotal = lines.reduce((s, l) => s + l.qty * l.rate, 0);
  const discAmt  = subtotal * discount / 100;
  const taxAmt   = (subtotal - discAmt) * tax;
  const total    = subtotal - discAmt + taxAmt;
  const currency = { INR: "₹", EUR: "€", GBP: "£" }[shop?.currency] || "$";

  const addLine    = () => setLines(l => [...l, { desc: "", qty: 1, rate: 0, type: "service" }]);
  const removeLine = i  => setLines(l => l.filter((_, j) => j !== i));
  const updLine    = (i, k, v) => setLines(l => l.map((x, j) => j === i ? { ...x, [k]: v } : x));

  function saveInvoice(markPaid) {
    setSaving(true);
    const record = {
      id: uid(), invNum, jobId: job?.id, roNum: job?.roNum,
      customer: job?.customer, vehicle: `${job?.year || ""} ${job?.make || ""} ${job?.model || ""}`.trim(),
      shopId: shop?.id, shopName: shop?.name, lines, discount,
      taxRate: shop?.tax || 8.5, subtotal, discAmt, taxAmt, total, currency, notes,
      paid: markPaid || paid, createdAt: nowISO(),
    };
    DB.set(`invoice:${record.id}`, record);
    if (job?.id) {
      const j = DB.get(`job:${job.id}`);
      if (j) DB.set(`job:${job.id}`, { ...j, status: markPaid ? "paid" : "invoiced", updatedAt: nowISO() });
    }
    setSavedId(record.id);
    if (markPaid) setPaid(true);
    setSaving(false);
    setToast(markPaid ? "Invoice marked paid & saved!" : "Invoice saved!");
  }

  function exportJSON() {
    const record = { invNum, customer: job?.customer, vehicle: `${job?.year} ${job?.make} ${job?.model}`, lines, subtotal, discount, taxAmt, total, currency, paid, notes, createdAt: nowISO() };
    const blob = new Blob([JSON.stringify(record, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `${invNum}.json`; a.click(); URL.revokeObjectURL(url);
    setToast("JSON exported!");
  }

  function exportTXT() {
    const txt = [
      "AUTODRIVE INVOICE",
      "=".repeat(42),
      `Invoice: ${invNum}`,
      `Date: ${today()}`,
      savedId ? `Record ID: ${savedId}` : "",
      "",
      `Customer: ${job?.customer || "—"}`,
      `Vehicle: ${job?.year} ${job?.make} ${job?.model}`,
      "",
      "SERVICES",
      "-".repeat(42),
      ...lines.filter(l => l.desc).map(l => `${l.desc.padEnd(30)} x${l.qty}  ${currency}${(l.qty * l.rate).toFixed(2)}`),
      "-".repeat(42),
      `Subtotal: ${currency}${subtotal.toFixed(2)}`,
      discount > 0 ? `Discount (${discount}%): -${currency}${discAmt.toFixed(2)}` : "",
      `Tax (${shop?.tax || 8.5}%): ${currency}${taxAmt.toFixed(2)}`,
      "=".repeat(42),
      `TOTAL: ${currency}${total.toFixed(2)}`,
      `Status: ${paid ? "PAID ✓" : "PENDING"}`,
      "",
      notes,
    ].filter(l => l !== null).join("\n");
    const blob = new Blob([txt], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `${invNum}.txt`; a.click(); URL.revokeObjectURL(url);
    setToast("Invoice downloaded!");
  }

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 380px", gap: 24, alignItems: "start" }}>
      {toast && <Toast msg={toast} onDone={() => setToast(null)} />}

      {/* Editor */}
      <div>
        <Card style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: T.muted, textTransform: "uppercase", letterSpacing: 1, marginBottom: 14 }}>Line Items</div>
          <div style={{ display: "grid", gridTemplateColumns: "2fr 55px 95px 85px 28px", gap: 8, marginBottom: 8 }}>
            {["Description", "Qty", "Rate", "Type", ""].map(h => <div key={h} style={{ fontSize: 11, color: T.muted, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.6 }}>{h}</div>)}
          </div>
          {lines.map((l, i) => (
            <div key={i} style={{ display: "grid", gridTemplateColumns: "2fr 55px 95px 85px 28px", gap: 8, marginBottom: 8, alignItems: "center" }}>
              <input value={l.desc} onChange={e => updLine(i, "desc", e.target.value)} placeholder="Service description" style={{ fontSize: 13 }} />
              <input type="number" value={l.qty} onChange={e => updLine(i, "qty", +e.target.value)} min="1" style={{ fontSize: 13, textAlign: "center" }} />
              <input type="number" value={l.rate} onChange={e => updLine(i, "rate", +e.target.value)} min="0" style={{ fontSize: 13 }} />
              <select value={l.type} onChange={e => updLine(i, "type", e.target.value)} style={{ fontSize: 12 }}>
                <option value="labor">Labor</option>
                <option value="service">Service</option>
                <option value="parts">Parts</option>
              </select>
              <button onClick={() => removeLine(i)} style={{ background: "none", border: "none", color: T.red, cursor: "pointer", fontSize: 18, lineHeight: 1 }}>×</button>
            </div>
          ))}
          <Btn variant="ghost" size="sm" onClick={addLine} style={{ marginTop: 8 }}>+ Add Line</Btn>
        </Card>

        <Card>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
            <Field label="Discount (%)"><input type="number" value={discount} onChange={e => setDiscount(+e.target.value)} min="0" max="100" /></Field>
            <div style={{ display: "flex", flexDirection: "column", justifyContent: "flex-end", paddingBottom: 2 }}>
              <div style={{ fontSize: 12, color: T.muted, marginBottom: 4 }}>Tax Rate</div>
              <div style={{ fontWeight: 700, color: T.blue }}>{shop?.tax || 8.5}% (from shop)</div>
            </div>
          </div>
          <Field label="Notes for Customer">
            <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3} style={{ resize: "vertical" }} />
          </Field>
          <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
            <Btn variant="ghost" size="sm" onClick={exportJSON}>📦 Export JSON</Btn>
            <Btn variant="secondary" size="sm" onClick={exportTXT}>📄 Download TXT</Btn>
          </div>
        </Card>
      </div>

      {/* Invoice Preview */}
      <div style={{ position: "sticky", top: 80 }}>
        <Card glow style={{ padding: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14, paddingBottom: 14, borderBottom: `1px solid ${T.border}` }}>
            <div>
              <div style={{ fontFamily: "'Barlow Condensed'", fontSize: 22, fontWeight: 900 }}>Auto<span style={{ color: T.blue }}>Drive</span></div>
              {shop?.name && <div style={{ fontSize: 12, color: T.muted }}>{shop.name}</div>}
            </div>
            <div style={{ textAlign: "right" }}>
              <Badge color={paid ? T.green : T.amber}>{paid ? "PAID" : "PENDING"}</Badge>
              <div style={{ fontSize: 11, color: T.muted, marginTop: 4 }}>{invNum}</div>
              {savedId && <div style={{ fontSize: 10, color: T.green, marginTop: 2 }}>✓ Saved</div>}
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 14 }}>
            {[["Billed To", job?.customer || "Customer"], ["Vehicle", job ? `${job.year} ${job.make} ${job.model}` : "—"], ["Date", today()], ["Mileage", job?.mileage || "—"]].map(([k, v]) => (
              <div key={k}>
                <div style={{ fontSize: 10, color: T.muted, textTransform: "uppercase", letterSpacing: 0.6 }}>{k}</div>
                <div style={{ fontWeight: 600, fontSize: 13 }}>{v}</div>
              </div>
            ))}
          </div>

          <div style={{ borderTop: `1px solid ${T.border}`, paddingTop: 10, marginBottom: 10 }}>
            {lines.filter(l => l.desc).map((l, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", marginBottom: 7, fontSize: 12 }}>
                <div><span>{l.desc}</span><span style={{ color: T.muted, marginLeft: 6 }}>×{l.qty}</span></div>
                <span style={{ fontWeight: 600 }}>{currency}{(l.qty * l.rate).toFixed(2)}</span>
              </div>
            ))}
          </div>

          <div style={{ borderTop: `1px solid ${T.border}`, paddingTop: 10, fontSize: 13 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5, color: T.muted }}><span>Subtotal</span><span>{currency}{subtotal.toFixed(2)}</span></div>
            {discount > 0 && <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5, color: T.amber }}><span>Discount ({discount}%)</span><span>-{currency}{discAmt.toFixed(2)}</span></div>}
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10, color: T.muted }}><span>Tax ({shop?.tax || 8.5}%)</span><span>{currency}{taxAmt.toFixed(2)}</span></div>
            <div style={{ background: T.night, borderRadius: 8, padding: "10px 12px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontWeight: 700, fontSize: 13 }}>Total Due</span>
              <span style={{ fontFamily: "'Barlow Condensed'", fontSize: 28, fontWeight: 900, color: paid ? T.green : T.blue }}>{currency}{total.toFixed(2)}</span>
            </div>
          </div>

          {notes && <div style={{ marginTop: 10, fontSize: 11, color: T.muted, fontStyle: "italic", lineHeight: 1.5 }}>{notes}</div>}

          <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 8 }}>
            {!paid ? (
              <>
                <Btn variant="success" style={{ width: "100%", justifyContent: "center" }} onClick={() => saveInvoice(true)} disabled={saving}>💳 {saving ? "Saving…" : "Mark Paid & Save"}</Btn>
                <Btn variant="secondary" style={{ width: "100%", justifyContent: "center" }} onClick={() => saveInvoice(false)} disabled={saving}>💾 {saving ? "Saving…" : "Save Invoice"}</Btn>
              </>
            ) : (
              <div style={{ textAlign: "center", color: T.green, fontWeight: 700, fontSize: 15, padding: "8px 0" }}>✓ Payment Received — {currency}{total.toFixed(2)}</div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

// ── MAIN APP ──────────────────────────────────────────────────────
export default function App() {
  const [activeFlow, setActiveFlow]   = useState(null);
  const [shopData, setShopData]       = useState(null);
  const [jobData, setJobData]         = useState(null);
  const [inspectData, setInspectData] = useState(null);
  const [toast, setToast]             = useState(null);
  const [showVault, setShowVault]     = useState(false);
  const [counts, setCounts]           = useState({ shops: 0, jobs: 0, inspections: 0, invoices: 0 });

  useEffect(() => {
    const el = document.createElement("style");
    el.textContent = GCSS;
    document.head.appendChild(el);
    loadCounts();
    return () => document.head.removeChild(el);
  }, []);

  function loadCounts() {
    setCounts({
      shops:       DB.list("shop:").length,
      jobs:        DB.list("job:").length,
      inspections: DB.list("inspection:").length,
      invoices:    DB.list("invoice:").length,
    });
  }

  const total = counts.shops + counts.jobs + counts.inspections + counts.invoices;
  const flows = [
    { id: "shop",    icon: "🏪", label: "Create Your Shop",   sub: "Set up shop profile, hours & settings",    color: T.blue,   done: !!shopData },
    { id: "job",     icon: "🔧", label: "Add a Job",          sub: "New customer, vehicle & services",          color: T.amber,  done: !!jobData },
    { id: "inspect", icon: "🔍", label: "Work & Inspect",     sub: "Log work time & run vehicle inspection",    color: T.purple, done: !!inspectData },
    { id: "invoice", icon: "🧾", label: "Invoice Generator",  sub: "Build, review, save & export invoices",     color: T.green,  done: false },
  ];

  function handleComplete(type, data) {
    if (type === "shop")    { setShopData(data);    setToast({ msg: `Shop "${data.name}" saved!` }); setActiveFlow(null); }
    if (type === "job")     { setJobData(data);     setToast({ msg: `Job ${data.roNum} saved!` });   setActiveFlow(null); }
    if (type === "inspect") { setInspectData(data); setToast({ msg: "Inspection saved!" });           setActiveFlow("invoice"); }
    loadCounts();
  }

  return (
    <div style={{ minHeight: "100vh", background: T.night }}>
      {toast && <Toast msg={toast.msg} onDone={() => setToast(null)} />}
      {showVault && <DataVault onClose={() => { setShowVault(false); loadCounts(); }} />}

      {/* NAV */}
      <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 100, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 24px", height: 56, background: "rgba(11,13,22,0.94)", backdropFilter: "blur(16px)", borderBottom: `1px solid ${T.border}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ fontFamily: "'Barlow Condensed'", fontSize: 26, fontWeight: 900, letterSpacing: -0.5, cursor: "pointer" }} onClick={() => setActiveFlow(null)}>
            Auto<span style={{ color: T.blue }}>Drive</span>
          </div>
          {shopData && <span style={{ fontSize: 13, color: T.muted }}>· {shopData.name}</span>}
        </div>
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          {flows.map(f => (
            <button key={f.id} onClick={() => setActiveFlow(f.id)} style={{ padding: "6px 12px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: 600, border: `1px solid ${activeFlow === f.id ? f.color : T.border}`, background: activeFlow === f.id ? f.color + "18" : "transparent", color: activeFlow === f.id ? f.color : T.muted, transition: "all .2s", display: "flex", alignItems: "center", gap: 5, fontFamily: "inherit" }}>
              {f.icon} {f.label}
              {f.done && <span style={{ width: 6, height: 6, borderRadius: "50%", background: T.green, display: "inline-block" }} />}
            </button>
          ))}
          <button onClick={() => setShowVault(true)} style={{ padding: "6px 13px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: 700, border: "1px solid rgba(139,92,246,.4)", background: "rgba(139,92,246,.12)", color: T.purple, fontFamily: "inherit", display: "flex", alignItems: "center", gap: 6 }}>
            🗄 Data Vault
            {total > 0 && <span style={{ background: T.purple, color: "#fff", fontSize: 10, fontWeight: 800, padding: "1px 6px", borderRadius: 100 }}>{total}</span>}
          </button>
        </div>
      </nav>

      {/* MAIN */}
      <main style={{ maxWidth: 1120, margin: "0 auto", padding: "76px 24px 60px" }}>

        {/* HOME */}
        {!activeFlow && (
          <div style={{ animation: "fadeIn .4s ease" }}>
            <div style={{ textAlign: "center", padding: "48px 0 40px" }}>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "5px 14px", borderRadius: 100, background: T.blueDim, border: "1px solid rgba(0,194,255,.2)", marginBottom: 20, fontSize: 12, fontWeight: 700, color: T.blue, letterSpacing: 1.5, textTransform: "uppercase" }}>
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: T.blue, animation: "pulse 1.5s infinite", display: "inline-block" }} />
                Shop Management Platform
              </div>
              <h1 style={{ fontFamily: "'Barlow Condensed'", fontSize: "clamp(44px,7vw,80px)", fontWeight: 900, lineHeight: 0.95, marginBottom: 16 }}>
                Run Your Shop.<br /><span style={{ color: T.blue }}>Not Paperwork.</span>
              </h1>
              <p style={{ color: T.muted, fontSize: 17, maxWidth: 480, margin: "0 auto 28px", lineHeight: 1.65 }}>
                AutoDrive saves every shop, job, inspection & invoice — data persists via localStorage and exports as JSON.
              </p>

              {/* Storage Counts */}
              <div style={{ display: "inline-flex", gap: 20, background: T.card, border: `1px solid ${T.border}`, borderRadius: 14, padding: "14px 28px", marginBottom: 32, flexWrap: "wrap", justifyContent: "center" }}>
                {[["🏪", counts.shops, "Shops"], ["🔧", counts.jobs, "Jobs"], ["🔍", counts.inspections, "Inspections"], ["🧾", counts.invoices, "Invoices"]].map(([icon, n, label]) => (
                  <div key={label} style={{ textAlign: "center", cursor: "pointer" }} onClick={() => n > 0 && setShowVault(true)}>
                    <div style={{ fontSize: 20 }}>{icon}</div>
                    <div style={{ fontFamily: "'Barlow Condensed'", fontSize: 26, fontWeight: 900, color: n > 0 ? T.blue : T.muted }}>{n}</div>
                    <div style={{ fontSize: 11, color: T.muted }}>{label}</div>
                  </div>
                ))}
                <div style={{ display: "flex", alignItems: "center", paddingLeft: 20, borderLeft: `1px solid ${T.border}` }}>
                  <Btn variant="purple" size="sm" onClick={() => setShowVault(true)}>🗄 Open Vault</Btn>
                </div>
              </div>
            </div>

            {/* Workflow Cards */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 18 }}>
              {flows.map((f, i) => (
                <div key={f.id} onClick={() => setActiveFlow(f.id)} style={{ background: T.card, border: `1px solid ${f.done ? f.color + "50" : T.border}`, borderRadius: 16, padding: 26, cursor: "pointer", transition: "all .22s", position: "relative", overflow: "hidden", animation: `fadeIn .4s ease ${i * 0.08}s both` }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = f.color + "80"; e.currentTarget.style.transform = "translateY(-3px)"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = f.done ? f.color + "50" : T.border; e.currentTarget.style.transform = "translateY(0)"; }}>
                  <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg,transparent,${f.color},transparent)`, opacity: f.done ? 1 : 0.3 }} />
                  <div style={{ fontSize: 34, marginBottom: 12 }}>{f.icon}</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 7 }}>
                    <h3 style={{ fontSize: 19, fontWeight: 800 }}>{f.label}</h3>
                    {f.done && <Badge color={T.green}>Done</Badge>}
                  </div>
                  <p style={{ color: T.muted, fontSize: 13, lineHeight: 1.6, marginBottom: 14 }}>{f.sub}</p>
                  <div style={{ color: f.color, fontWeight: 700, fontSize: 13 }}>Open workflow →</div>
                </div>
              ))}
            </div>

            {/* Stats */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginTop: 28 }}>
              {[["12k+", "Shops"], ["3.2M", "Repair Orders"], ["$0", "To Start"], ["4.9★", "Rating"]].map(([n, l]) => (
                <div key={l} style={{ background: T.panel, border: `1px solid ${T.border}`, borderRadius: 12, padding: "16px 20px", textAlign: "center" }}>
                  <div style={{ fontFamily: "'Barlow Condensed'", fontSize: 36, fontWeight: 900, color: T.blue }}>{n}</div>
                  <div style={{ color: T.muted, fontSize: 12, marginTop: 4 }}>{l}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* WORKFLOWS */}
        {activeFlow && (
          <div style={{ animation: "fadeIn .3s ease" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
              <button onClick={() => setActiveFlow(null)} style={{ background: "none", border: `1px solid ${T.border}`, color: T.muted, padding: "7px 14px", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 600, fontFamily: "inherit" }}>← Home</button>
              <div>
                <h2 style={{ fontFamily: "'Barlow Condensed'", fontSize: 30, fontWeight: 900, lineHeight: 1 }}>
                  {flows.find(f => f.id === activeFlow)?.icon} {flows.find(f => f.id === activeFlow)?.label}
                </h2>
                <div style={{ color: T.muted, fontSize: 13 }}>{flows.find(f => f.id === activeFlow)?.sub}</div>
              </div>
            </div>
            {activeFlow === "shop"    && <WorkflowCreateShop onComplete={s => handleComplete("shop", s)} />}
            {activeFlow === "job"     && <WorkflowAddJob shop={shopData} onComplete={j => handleComplete("job", j)} />}
            {activeFlow === "inspect" && <WorkflowInspect job={jobData} onComplete={d => handleComplete("inspect", d)} />}
            {activeFlow === "invoice" && <WorkflowInvoice job={jobData} shop={shopData} />}
          </div>
        )}
      </main>
    </div>
  );
}
