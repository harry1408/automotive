import { useState, useEffect, useRef } from "react";

// ─── DESIGN TOKENS ────────────────────────────────────────────────
const T = {
  night: "#0B0D16",
  panel: "#131520",
  card: "#1A1D2E",
  border: "rgba(255,255,255,0.08)",
  blue: "#00C2FF",
  blueDim: "rgba(0,194,255,0.10)",
  amber: "#FF6B35",
  amberDim: "rgba(255,107,53,0.10)",
  green: "#00E5A0",
  greenDim: "rgba(0,229,160,0.10)",
  red: "#FF4D6A",
  muted: "#7A849A",
  text: "#EEF2F7",
};

// ─── GLOBAL STYLES (injected once) ────────────────────────────────
const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Barlow+Condensed:wght@700;800;900&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: ${T.night}; color: ${T.text}; font-family: 'Inter', sans-serif; }
  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: ${T.panel}; }
  ::-webkit-scrollbar-thumb { background: #2A2D40; border-radius: 3px; }
  input, select, textarea {
    background: ${T.card}; border: 1px solid ${T.border}; color: ${T.text};
    border-radius: 8px; padding: 10px 14px; font-family: 'Inter', sans-serif;
    font-size: 14px; width: 100%; outline: none; transition: border-color .2s;
  }
  input:focus, select:focus, textarea:focus { border-color: ${T.blue}; }
  input::placeholder, textarea::placeholder { color: ${T.muted}; }
  select option { background: ${T.card}; }
  label { font-size: 12px; font-weight: 600; color: ${T.muted}; text-transform: uppercase; letter-spacing: .8px; display: block; margin-bottom: 6px; }
  @keyframes fadeIn { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
  @keyframes slideIn { from{opacity:0;transform:translateX(30px)} to{opacity:1;transform:translateX(0)} }
  @keyframes pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.5;transform:scale(1.2)} }
  @keyframes spin { to{transform:rotate(360deg)} }
  @keyframes checkPop { 0%{transform:scale(0)} 60%{transform:scale(1.2)} 100%{transform:scale(1)} }
`;

// ─── UTILITIES ────────────────────────────────────────────────────
const uid = () => Math.random().toString(36).slice(2, 8).toUpperCase();
const today = () => new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

// ─── SUB-COMPONENTS ───────────────────────────────────────────────

function Btn({ children, variant = "primary", onClick, disabled, style = {}, size = "md" }) {
  const pad = size === "sm" ? "7px 16px" : size === "lg" ? "14px 28px" : "10px 20px";
  const fs = size === "sm" ? 13 : size === "lg" ? 15 : 14;
  const base = {
    padding: pad, fontSize: fs, fontWeight: 700, borderRadius: 9, cursor: disabled ? "not-allowed" : "pointer",
    border: "none", transition: "all .18s", display: "inline-flex", alignItems: "center", gap: 7,
    fontFamily: "'Inter', sans-serif", opacity: disabled ? 0.5 : 1, ...style,
  };
  const variants = {
    primary: { background: T.blue, color: T.night },
    secondary: { background: "transparent", border: `1px solid ${T.border}`, color: T.text },
    danger: { background: T.red, color: "#fff" },
    ghost: { background: T.blueDim, color: T.blue, border: `1px solid rgba(0,194,255,.2)` },
    success: { background: T.green, color: T.night },
    amber: { background: T.amber, color: "#fff" },
  };
  return (
    <button style={{ ...base, ...variants[variant] }} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}

function Card({ children, style = {}, glow }) {
  return (
    <div style={{
      background: T.card, border: `1px solid ${glow ? T.blue : T.border}`,
      borderRadius: 14, padding: 24, boxShadow: glow ? `0 0 24px rgba(0,194,255,.12)` : "none",
      animation: "fadeIn .35s ease", ...style
    }}>{children}</div>
  );
}

function Badge({ children, color = T.blue }) {
  return (
    <span style={{
      background: color + "18", color, border: `1px solid ${color}28`,
      fontSize: 11, fontWeight: 700, padding: "3px 9px", borderRadius: 100,
      textTransform: "uppercase", letterSpacing: .6,
    }}>{children}</span>
  );
}

function Toast({ msg, onDone }) {
  useEffect(() => { const t = setTimeout(onDone, 2800); return () => clearTimeout(t); }, []);
  return (
    <div style={{
      position: "fixed", bottom: 28, right: 28, zIndex: 9999,
      background: T.green, color: T.night, padding: "13px 22px", borderRadius: 12,
      fontWeight: 700, fontSize: 14, boxShadow: "0 8px 32px rgba(0,0,0,.4)",
      animation: "fadeIn .3s ease", display: "flex", alignItems: "center", gap: 10,
    }}>✓ {msg}</div>
  );
}

function StepBar({ steps, current }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 0, marginBottom: 32 }}>
      {steps.map((s, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", flex: i < steps.length - 1 ? 1 : "none" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
            <div style={{
              width: 30, height: 30, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
              background: i < current ? T.green : i === current ? T.blue : T.card,
              border: `2px solid ${i < current ? T.green : i === current ? T.blue : T.border}`,
              fontSize: 12, fontWeight: 800, color: i < current ? T.night : i === current ? T.night : T.muted,
              transition: "all .3s",
            }}>
              {i < current ? "✓" : i + 1}
            </div>
            <span style={{ fontSize: 13, fontWeight: i === current ? 700 : 400, color: i === current ? T.text : T.muted, whiteSpace: "nowrap" }}>
              {s}
            </span>
          </div>
          {i < steps.length - 1 && (
            <div style={{ flex: 1, height: 2, margin: "0 12px", background: i < current ? T.green : T.border, transition: "background .4s" }} />
          )}
        </div>
      ))}
    </div>
  );
}

function Field({ label, children }) {
  return <div style={{ marginBottom: 18 }}><label>{label}</label>{children}</div>;
}

// ─── WORKFLOW 1: CREATE YOUR SHOP ─────────────────────────────────
function WorkflowCreateShop({ onComplete }) {
  const [step, setStep] = useState(0);
  const [shop, setShop] = useState({
    name: "", type: "auto_repair", phone: "", email: "", address: "", city: "", state: "", zip: "",
    openTime: "08:00", closeTime: "18:00", days: ["Mon", "Tue", "Wed", "Thu", "Fri"],
    currency: "USD", tax: "8.5", logo: "🔧",
  });
  const [done, setDone] = useState(false);
  const upd = (k, v) => setShop(p => ({ ...p, [k]: v }));
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const icons = ["🔧", "🚗", "⚙️", "🛞", "🏎️", "🚐", "🔩"];

  const steps = ["Shop Info", "Hours & Days", "Settings", "Review"];

  const canNext = [
    shop.name && shop.type && shop.phone && shop.email,
    shop.openTime && shop.closeTime && shop.days.length,
    shop.tax !== "",
    true,
  ];

  if (done) return (
    <div style={{ textAlign: "center", padding: "60px 0", animation: "fadeIn .4s ease" }}>
      <div style={{ fontSize: 72, marginBottom: 16, animation: "checkPop .5s ease" }}>{shop.logo}</div>
      <div style={{ fontFamily: "'Barlow Condensed'", fontSize: 48, fontWeight: 900, color: T.blue, marginBottom: 8 }}>
        {shop.name}
      </div>
      <div style={{ color: T.muted, marginBottom: 8 }}>{shop.address}, {shop.city}, {shop.state}</div>
      <Badge color={T.green}>Shop Created Successfully</Badge>
      <p style={{ color: T.muted, marginTop: 20, marginBottom: 32, fontSize: 15 }}>
        Your shop is live. Start adding jobs to your board.
      </p>
      <Btn size="lg" onClick={() => onComplete(shop)}>Go to Dashboard →</Btn>
    </div>
  );

  return (
    <div>
      <StepBar steps={steps} current={step} />
      <Card>
        {step === 0 && (
          <div style={{ animation: "slideIn .3s ease" }}>
            <div style={{ marginBottom: 24 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: T.muted, marginBottom: 10, textTransform: "uppercase", letterSpacing: 1 }}>Choose your icon</div>
              <div style={{ display: "flex", gap: 10 }}>
                {icons.map(i => (
                  <div key={i} onClick={() => upd("logo", i)} style={{
                    width: 48, height: 48, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 24, cursor: "pointer", border: `2px solid ${shop.logo === i ? T.blue : T.border}`,
                    background: shop.logo === i ? T.blueDim : T.night, transition: "all .2s",
                  }}>{i}</div>
                ))}
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <Field label="Shop Name *">
                <input value={shop.name} onChange={e => upd("name", e.target.value)} placeholder="e.g. Mike's Auto Repair" />
              </Field>
              <Field label="Shop Type *">
                <select value={shop.type} onChange={e => upd("type", e.target.value)}>
                  <option value="auto_repair">Auto Repair</option>
                  <option value="tire_shop">Tire Shop</option>
                  <option value="detailing">Detailing & Wrap</option>
                  <option value="motorcycle">Motorcycle Repair</option>
                  <option value="rv">RV Repair</option>
                </select>
              </Field>
              <Field label="Phone *">
                <input value={shop.phone} onChange={e => upd("phone", e.target.value)} placeholder="+1 (555) 000-0000" />
              </Field>
              <Field label="Email *">
                <input value={shop.email} onChange={e => upd("email", e.target.value)} placeholder="shop@example.com" />
              </Field>
              <Field label="Street Address">
                <input value={shop.address} onChange={e => upd("address", e.target.value)} placeholder="123 Main St" />
              </Field>
              <Field label="City">
                <input value={shop.city} onChange={e => upd("city", e.target.value)} placeholder="Chicago" />
              </Field>
              <Field label="State">
                <input value={shop.state} onChange={e => upd("state", e.target.value)} placeholder="IL" />
              </Field>
              <Field label="ZIP">
                <input value={shop.zip} onChange={e => upd("zip", e.target.value)} placeholder="60601" />
              </Field>
            </div>
          </div>
        )}

        {step === 1 && (
          <div style={{ animation: "slideIn .3s ease" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }}>
              <Field label="Opening Time">
                <input type="time" value={shop.openTime} onChange={e => upd("openTime", e.target.value)} />
              </Field>
              <Field label="Closing Time">
                <input type="time" value={shop.closeTime} onChange={e => upd("closeTime", e.target.value)} />
              </Field>
            </div>
            <label>Working Days</label>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 8 }}>
              {days.map(d => {
                const active = shop.days.includes(d);
                return (
                  <div key={d} onClick={() => upd("days", active ? shop.days.filter(x => x !== d) : [...shop.days, d])}
                    style={{
                      padding: "8px 18px", borderRadius: 8, cursor: "pointer", fontWeight: 700, fontSize: 13,
                      border: `2px solid ${active ? T.blue : T.border}`,
                      background: active ? T.blueDim : "transparent", color: active ? T.blue : T.muted,
                      transition: "all .2s",
                    }}>{d}</div>
                );
              })}
            </div>
          </div>
        )}

        {step === 2 && (
          <div style={{ animation: "slideIn .3s ease" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <Field label="Currency">
                <select value={shop.currency} onChange={e => upd("currency", e.target.value)}>
                  <option value="USD">USD — US Dollar</option>
                  <option value="EUR">EUR — Euro</option>
                  <option value="GBP">GBP — British Pound</option>
                  <option value="CAD">CAD — Canadian Dollar</option>
                  <option value="INR">INR — Indian Rupee</option>
                </select>
              </Field>
              <Field label="Tax Rate (%)">
                <input type="number" value={shop.tax} onChange={e => upd("tax", e.target.value)} placeholder="8.5" step="0.1" min="0" max="30" />
              </Field>
            </div>
            <div style={{ background: T.night, borderRadius: 10, padding: 16, marginTop: 8 }}>
              <div style={{ fontSize: 13, color: T.muted, marginBottom: 6 }}>Tax preview on $200 service</div>
              <div style={{ fontFamily: "'Barlow Condensed'", fontSize: 28, fontWeight: 900, color: T.green }}>
                ${(200 * (1 + parseFloat(shop.tax || 0) / 100)).toFixed(2)} total
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div style={{ animation: "slideIn .3s ease" }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: T.muted, textTransform: "uppercase", letterSpacing: 1, marginBottom: 16 }}>Review your shop</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              {[
                ["Shop Name", shop.name], ["Type", shop.type.replace("_", " ")],
                ["Phone", shop.phone], ["Email", shop.email],
                ["Address", `${shop.address}, ${shop.city}`], ["Hours", `${shop.openTime} – ${shop.closeTime}`],
                ["Working Days", shop.days.join(", ")], ["Tax Rate", `${shop.tax}%`],
              ].map(([k, v]) => (
                <div key={k} style={{ background: T.night, borderRadius: 8, padding: 12 }}>
                  <div style={{ fontSize: 11, color: T.muted, marginBottom: 3, textTransform: "uppercase", letterSpacing: .6 }}>{k}</div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{v || "—"}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 28 }}>
          <Btn variant="secondary" onClick={() => setStep(s => s - 1)} disabled={step === 0}>← Back</Btn>
          {step < 3
            ? <Btn onClick={() => canNext[step] && setStep(s => s + 1)} disabled={!canNext[step]}>Continue →</Btn>
            : <Btn variant="success" onClick={() => setDone(true)}>🚀 Create Shop</Btn>
          }
        </div>
      </Card>
    </div>
  );
}

// ─── WORKFLOW 2: ADD JOB ──────────────────────────────────────────
function WorkflowAddJob({ shop, onComplete }) {
  const [step, setStep] = useState(0);
  const [job, setJob] = useState({
    customer: "", phone: "", email: "", vehicle: "", year: "", make: "", model: "", plate: "", mileage: "",
    services: [], note: "", tech: "", priority: "normal", scheduled: "",
  });
  const [done, setDone] = useState(false);
  const upd = (k, v) => setJob(p => ({ ...p, [k]: v }));

  const serviceList = [
    { id: "oil", label: "Oil Change", price: 49, tag: "Routine" },
    { id: "brake", label: "Brake Service", price: 180, tag: "Safety" },
    { id: "tires", label: "Tire Rotation / Replacement", price: 80, tag: "Routine" },
    { id: "engine", label: "Engine Diagnostics", price: 120, tag: "Diagnostic" },
    { id: "ac", label: "A/C Service", price: 95, tag: "Comfort" },
    { id: "battery", label: "Battery Check / Replace", price: 60, tag: "Electrical" },
    { id: "align", label: "Wheel Alignment", price: 90, tag: "Routine" },
    { id: "trans", label: "Transmission Service", price: 200, tag: "Major" },
    { id: "coolant", label: "Coolant Flush", price: 70, tag: "Routine" },
    { id: "custom", label: "Custom Service", price: 0, tag: "Other" },
  ];

  const toggleSvc = (id) => {
    if (job.services.includes(id)) upd("services", job.services.filter(x => x !== id));
    else upd("services", [...job.services, id]);
  };

  const totalPrice = job.services.reduce((s, id) => s + (serviceList.find(x => x.id === id)?.price || 0), 0);
  const steps = ["Customer", "Vehicle", "Services", "Assign & Schedule"];

  const canNext = [
    job.customer && job.phone,
    job.make && job.model && job.year,
    job.services.length > 0,
    true,
  ];

  const roNum = `RO-${uid()}`;

  if (done) return (
    <div style={{ textAlign: "center", padding: "60px 0", animation: "fadeIn .4s ease" }}>
      <div style={{ fontSize: 56, marginBottom: 16 }}>🔧</div>
      <div style={{ fontFamily: "'Barlow Condensed'", fontSize: 42, fontWeight: 900, color: T.blue, marginBottom: 6 }}>Job Created!</div>
      <Badge color={T.amber}>{roNum}</Badge>
      <div style={{ color: T.muted, margin: "16px 0 6px" }}>{job.customer} · {job.year} {job.make} {job.model}</div>
      <div style={{ color: T.green, fontWeight: 700, fontSize: 18, marginBottom: 28 }}>
        {job.services.length} service{job.services.length > 1 ? "s" : ""} · Est. ${totalPrice}
      </div>
      <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
        <Btn onClick={() => onComplete({ ...job, roNum, totalPrice, id: uid() })}>Go to Job Board →</Btn>
        <Btn variant="secondary" onClick={() => { setStep(0); setJob({ customer:"",phone:"",email:"",vehicle:"",year:"",make:"",model:"",plate:"",mileage:"",services:[],note:"",tech:"",priority:"normal",scheduled:"" }); setDone(false); }}>+ Add Another</Btn>
      </div>
    </div>
  );

  return (
    <div>
      <StepBar steps={steps} current={step} />
      <Card>
        {step === 0 && (
          <div style={{ animation: "slideIn .3s ease" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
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
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginBottom: 16 }}>
              <Field label="Year *"><input value={job.year} onChange={e => upd("year", e.target.value)} placeholder="2020" maxLength="4" /></Field>
              <Field label="Make *"><input value={job.make} onChange={e => upd("make", e.target.value)} placeholder="Toyota" /></Field>
              <Field label="Model *"><input value={job.model} onChange={e => upd("model", e.target.value)} placeholder="Camry" /></Field>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <Field label="License Plate"><input value={job.plate} onChange={e => upd("plate", e.target.value)} placeholder="ABC-1234" /></Field>
              <Field label="Current Mileage"><input value={job.mileage} onChange={e => upd("mileage", e.target.value)} placeholder="48,000" /></Field>
            </div>
          </div>
        )}

        {step === 2 && (
          <div style={{ animation: "slideIn .3s ease" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
              {serviceList.map(s => {
                const active = job.services.includes(s.id);
                return (
                  <div key={s.id} onClick={() => toggleSvc(s.id)} style={{
                    border: `2px solid ${active ? T.blue : T.border}`, borderRadius: 10, padding: "12px 14px",
                    cursor: "pointer", background: active ? T.blueDim : "transparent", transition: "all .2s",
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                  }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14, color: active ? T.blue : T.text }}>{s.label}</div>
                      <div style={{ fontSize: 11, color: T.muted, marginTop: 2 }}>{s.tag}</div>
                    </div>
                    <div style={{ fontWeight: 800, color: active ? T.green : T.muted, fontSize: 15 }}>
                      {s.price ? `$${s.price}` : "Custom"}
                    </div>
                  </div>
                );
              })}
            </div>
            {job.services.length > 0 && (
              <div style={{ background: T.night, borderRadius: 10, padding: "12px 16px", display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: T.muted }}>Estimated total</span>
                <span style={{ fontFamily: "'Barlow Condensed'", fontSize: 24, fontWeight: 900, color: T.green }}>${totalPrice}</span>
              </div>
            )}
            <Field label="Customer Notes" style={{ marginTop: 16 }}>
              <textarea value={job.note} onChange={e => upd("note", e.target.value)} rows={3} placeholder="Any specific concerns or requests..." style={{ resize: "vertical" }} />
            </Field>
          </div>
        )}

        {step === 3 && (
          <div style={{ animation: "slideIn .3s ease" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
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
            <div style={{ background: T.night, borderRadius: 10, padding: 16, marginTop: 8 }}>
              <div style={{ fontSize: 12, color: T.muted, marginBottom: 10, textTransform: "uppercase", letterSpacing: 1, fontWeight: 700 }}>Job Summary</div>
              <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
                <div><div style={{ fontSize: 11, color: T.muted }}>Customer</div><div style={{ fontWeight: 700 }}>{job.customer}</div></div>
                <div><div style={{ fontSize: 11, color: T.muted }}>Vehicle</div><div style={{ fontWeight: 700 }}>{job.year} {job.make} {job.model}</div></div>
                <div><div style={{ fontSize: 11, color: T.muted }}>Services</div><div style={{ fontWeight: 700 }}>{job.services.length} selected</div></div>
                <div><div style={{ fontSize: 11, color: T.muted }}>Est. Total</div><div style={{ fontWeight: 700, color: T.green }}>${totalPrice}</div></div>
              </div>
            </div>
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 28 }}>
          <Btn variant="secondary" onClick={() => setStep(s => s - 1)} disabled={step === 0}>← Back</Btn>
          {step < 3
            ? <Btn onClick={() => canNext[step] && setStep(s => s + 1)} disabled={!canNext[step]}>Continue →</Btn>
            : <Btn variant="amber" onClick={() => setDone(true)}>🔧 Create Job</Btn>
          }
        </div>
      </Card>
    </div>
  );
}

// ─── WORKFLOW 3: WORK & INSPECT ───────────────────────────────────
function WorkflowInspect({ job, onComplete }) {
  const items = [
    { id: "tires", label: "Tire Tread & Pressure", icon: "🛞" },
    { id: "brakes", label: "Brake Pads & Rotors", icon: "🔴" },
    { id: "fluids", label: "Fluid Levels", icon: "💧" },
    { id: "battery", label: "Battery & Charging", icon: "⚡" },
    { id: "belts", label: "Belts & Hoses", icon: "🔗" },
    { id: "lights", label: "Lights & Signals", icon: "💡" },
    { id: "ac", label: "A/C & Heating", icon: "❄️" },
    { id: "engine", label: "Engine & Oil", icon: "🔧" },
    { id: "exhaust", label: "Exhaust System", icon: "💨" },
    { id: "wipers", label: "Wipers & Visibility", icon: "🌧️" },
  ];

  const [results, setResults] = useState({});
  const [notes, setNotes] = useState({});
  const [status, setStatus] = useState("in_progress"); // in_progress → inspecting → done
  const [timer, setTimer] = useState(0);
  const [running, setRunning] = useState(false);
  const [sent, setSent] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    if (running) timerRef.current = setInterval(() => setTimer(t => t + 1), 1000);
    else clearInterval(timerRef.current);
    return () => clearInterval(timerRef.current);
  }, [running]);

  const fmt = (s) => `${String(Math.floor(s / 3600)).padStart(2,"0")}:${String(Math.floor((s%3600)/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`;

  const setResult = (id, val) => setResults(p => ({ ...p, [id]: val }));
  const setNote = (id, val) => setNotes(p => ({ ...p, [id]: val }));

  const done = items.every(i => results[i.id]);
  const issues = items.filter(i => results[i.id] === "bad").length;
  const warnings = items.filter(i => results[i.id] === "warn").length;

  const colorOf = (v) => ({ good: T.green, warn: T.amber, bad: T.red }[v] || T.border);
  const labelOf = (v) => ({ good: "✓ Good", warn: "⚠ Attention", bad: "✗ Needs Fix" }[v] || "");

  if (sent) return (
    <div style={{ textAlign: "center", padding: "60px 0", animation: "fadeIn .4s ease" }}>
      <div style={{ fontSize: 56, marginBottom: 16 }}>📋</div>
      <div style={{ fontFamily: "'Barlow Condensed'", fontSize: 42, fontWeight: 900, color: T.green, marginBottom: 8 }}>Report Sent!</div>
      <p style={{ color: T.muted, marginBottom: 24 }}>The inspection report has been sent to the customer for review.</p>
      <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
        {[{ label: "✓ Good", count: items.filter(i => results[i.id] === "good").length, color: T.green },
          { label: "⚠ Attention", count: warnings, color: T.amber },
          { label: "✗ Issues", count: issues, color: T.red }].map(x => (
          <div key={x.label} style={{ background: x.color + "15", border: `1px solid ${x.color}30`, borderRadius: 10, padding: "16px 24px", textAlign: "center" }}>
            <div style={{ fontFamily: "'Barlow Condensed'", fontSize: 36, fontWeight: 900, color: x.color }}>{x.count}</div>
            <div style={{ fontSize: 13, color: T.muted }}>{x.label}</div>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 32 }}><Btn size="lg" onClick={() => onComplete({ results, notes, timer })}>Generate Invoice →</Btn></div>
    </div>
  );

  return (
    <div>
      {/* Timer Bar */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24, background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, padding: "14px 20px" }}>
        <div>
          <div style={{ fontSize: 11, color: T.muted, textTransform: "uppercase", letterSpacing: 1, fontWeight: 700 }}>Job Timer — {job?.roNum || "RO-DEMO"}</div>
          <div style={{ fontFamily: "'Barlow Condensed'", fontSize: 36, fontWeight: 900, color: running ? T.blue : T.text, letterSpacing: 2 }}>{fmt(timer)}</div>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <Btn variant={running ? "secondary" : "primary"} onClick={() => setRunning(r => !r)}>
            {running ? "⏸ Pause" : "▶ Start Timer"}
          </Btn>
          {timer > 0 && <Btn variant="secondary" onClick={() => { setTimer(0); setRunning(false); }}>Reset</Btn>}
        </div>
      </div>

      {/* Inspection Items */}
      <div style={{ display: "grid", gap: 10 }}>
        {items.map(item => (
          <div key={item.id} style={{
            background: T.card, border: `1px solid ${results[item.id] ? colorOf(results[item.id]) + "40" : T.border}`,
            borderRadius: 12, padding: "14px 18px", transition: "border-color .2s",
          }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontSize: 22 }}>{item.icon}</span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{item.label}</div>
                  {results[item.id] && <div style={{ fontSize: 12, color: colorOf(results[item.id]), fontWeight: 700 }}>{labelOf(results[item.id])}</div>}
                </div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                {["good", "warn", "bad"].map(v => (
                  <button key={v} onClick={() => setResult(item.id, results[item.id] === v ? undefined : v)} style={{
                    padding: "7px 14px", borderRadius: 8, border: `2px solid ${results[item.id] === v ? colorOf(v) : T.border}`,
                    background: results[item.id] === v ? colorOf(v) + "20" : "transparent",
                    color: results[item.id] === v ? colorOf(v) : T.muted,
                    cursor: "pointer", fontWeight: 700, fontSize: 12, transition: "all .18s",
                  }}>
                    {v === "good" ? "✓" : v === "warn" ? "⚠" : "✗"}
                  </button>
                ))}
              </div>
            </div>
            {results[item.id] && results[item.id] !== "good" && (
              <div style={{ marginTop: 10 }}>
                <input value={notes[item.id] || ""} onChange={e => setNote(item.id, e.target.value)}
                  placeholder={`Add note for ${item.label.toLowerCase()}...`}
                  style={{ fontSize: 13, padding: "8px 12px", background: T.night }} />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Summary + send */}
      {done && (
        <div style={{ marginTop: 20, background: T.night, borderRadius: 12, padding: 20, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", gap: 20 }}>
            <span style={{ color: T.green, fontWeight: 700 }}>✓ {items.filter(i => results[i.id] === "good").length} Good</span>
            <span style={{ color: T.amber, fontWeight: 700 }}>⚠ {warnings} Attention</span>
            <span style={{ color: T.red, fontWeight: 700 }}>✗ {issues} Issues</span>
          </div>
          <Btn variant="success" onClick={() => setSent(true)}>📤 Send Report to Customer</Btn>
        </div>
      )}
      {!done && (
        <div style={{ marginTop: 16, color: T.muted, fontSize: 13, textAlign: "center" }}>
          {items.filter(i => results[i.id]).length} / {items.length} items inspected
        </div>
      )}
    </div>
  );
}

// ─── WORKFLOW 4: INVOICE GENERATOR ───────────────────────────────
function WorkflowInvoice({ job, shop, inspectData }) {
  const [lines, setLines] = useState(() => {
    const base = [
      { desc: "Labor — Diagnostic & Assessment", qty: 1, rate: 85, type: "labor" },
    ];
    if (job?.services?.includes("oil")) base.push({ desc: "Oil & Filter Change", qty: 1, rate: 49, type: "service" });
    if (job?.services?.includes("brake")) base.push({ desc: "Brake Pad Replacement", qty: 1, rate: 180, type: "service" });
    if (job?.services?.includes("tires")) base.push({ desc: "Tire Rotation", qty: 4, rate: 20, type: "parts" });
    if (job?.services?.includes("ac")) base.push({ desc: "A/C Recharge", qty: 1, rate: 95, type: "service" });
    if (base.length === 1) base.push({ desc: "General Service", qty: 1, rate: 120, type: "service" });
    return base;
  });
  const [discount, setDiscount] = useState(0);
  const [notes, setNotes] = useState("Thank you for choosing AutoDrive. Please return within 3 months or 3,000 miles for your next service.");
  const [paid, setPaid] = useState(false);
  const [toast, setToast] = useState("");

  const tax = parseFloat(shop?.tax || 8.5) / 100;
  const subtotal = lines.reduce((s, l) => s + (l.qty * l.rate), 0);
  const discAmt = (subtotal * discount) / 100;
  const taxAmt = (subtotal - discAmt) * tax;
  const total = subtotal - discAmt + taxAmt;

  const addLine = () => setLines(l => [...l, { desc: "", qty: 1, rate: 0, type: "service" }]);
  const removeLine = (i) => setLines(l => l.filter((_, j) => j !== i));
  const updLine = (i, k, v) => setLines(l => l.map((x, j) => j === i ? { ...x, [k]: v } : x));

  const invNum = `INV-${uid()}`;
  const currency = shop?.currency === "INR" ? "₹" : shop?.currency === "EUR" ? "€" : shop?.currency === "GBP" ? "£" : "$";

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 380px", gap: 24, alignItems: "start" }}>
      {toast && <Toast msg={toast} onDone={() => setToast("")} />}

      {/* Editor */}
      <div>
        <Card style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: T.muted, textTransform: "uppercase", letterSpacing: 1, marginBottom: 14 }}>Line Items</div>
          <div style={{ display: "grid", gridTemplateColumns: "2fr 60px 100px 90px 32px", gap: 8, marginBottom: 8 }}>
            {["Description", "Qty", "Rate", "Type", ""].map(h => (
              <div key={h} style={{ fontSize: 11, color: T.muted, fontWeight: 700, textTransform: "uppercase", letterSpacing: .6 }}>{h}</div>
            ))}
          </div>
          {lines.map((l, i) => (
            <div key={i} style={{ display: "grid", gridTemplateColumns: "2fr 60px 100px 90px 32px", gap: 8, marginBottom: 8, alignItems: "center" }}>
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
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
            <Field label="Discount (%)">
              <input type="number" value={discount} onChange={e => setDiscount(+e.target.value)} min="0" max="100" />
            </Field>
            <div style={{ display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
              <div style={{ fontSize: 12, color: T.muted, marginBottom: 4 }}>Tax Rate</div>
              <div style={{ fontWeight: 700, color: T.blue, fontSize: 16 }}>{shop?.tax || 8.5}% (from shop settings)</div>
            </div>
          </div>
          <Field label="Notes for Customer">
            <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3} style={{ resize: "vertical" }} />
          </Field>
        </Card>
      </div>

      {/* Invoice Preview */}
      <div style={{ position: "sticky", top: 80 }}>
        <Card glow style={{ padding: 20 }}>
          {/* Header */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16, paddingBottom: 14, borderBottom: `1px solid ${T.border}` }}>
            <div>
              <div style={{ fontFamily: "'Barlow Condensed'", fontSize: 22, fontWeight: 900 }}>
                Auto<span style={{ color: T.blue }}>Drive</span>
              </div>
              {shop?.name && <div style={{ fontSize: 12, color: T.muted }}>{shop.name}</div>}
              {shop?.address && <div style={{ fontSize: 11, color: T.muted }}>{shop.address}, {shop.city}</div>}
            </div>
            <div>
              <Badge color={paid ? T.green : T.amber}>{paid ? "PAID" : "PENDING"}</Badge>
              <div style={{ fontSize: 11, color: T.muted, marginTop: 4, textAlign: "right" }}>{invNum}</div>
            </div>
          </div>

          {/* Customer & vehicle */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 14 }}>
            {[
              ["Billed To", job?.customer || "Customer Name"],
              ["Vehicle", job ? `${job.year} ${job.make} ${job.model}` : "—"],
              ["Date", today()],
              ["Mileage", job?.mileage || "—"],
            ].map(([k, v]) => (
              <div key={k}>
                <div style={{ fontSize: 10, color: T.muted, textTransform: "uppercase", letterSpacing: .6 }}>{k}</div>
                <div style={{ fontWeight: 600, fontSize: 13 }}>{v}</div>
              </div>
            ))}
          </div>

          {/* Lines */}
          <div style={{ borderTop: `1px solid ${T.border}`, paddingTop: 10, marginBottom: 10 }}>
            {lines.filter(l => l.desc).map((l, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", marginBottom: 7, fontSize: 12 }}>
                <div>
                  <span>{l.desc}</span>
                  <span style={{ color: T.muted, marginLeft: 6 }}>×{l.qty}</span>
                </div>
                <span style={{ fontWeight: 600 }}>{currency}{(l.qty * l.rate).toFixed(2)}</span>
              </div>
            ))}
          </div>

          {/* Totals */}
          <div style={{ borderTop: `1px solid ${T.border}`, paddingTop: 10, fontSize: 13 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5, color: T.muted }}>
              <span>Subtotal</span><span>{currency}{subtotal.toFixed(2)}</span>
            </div>
            {discount > 0 && (
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5, color: T.amber }}>
                <span>Discount ({discount}%)</span><span>-{currency}{discAmt.toFixed(2)}</span>
              </div>
            )}
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10, color: T.muted }}>
              <span>Tax ({shop?.tax || 8.5}%)</span><span>{currency}{taxAmt.toFixed(2)}</span>
            </div>
            <div style={{ background: T.night, borderRadius: 8, padding: "10px 12px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontWeight: 700, fontSize: 13 }}>Total Due</span>
              <span style={{ fontFamily: "'Barlow Condensed'", fontSize: 28, fontWeight: 900, color: paid ? T.green : T.blue }}>{currency}{total.toFixed(2)}</span>
            </div>
          </div>

          {notes && <div style={{ marginTop: 12, fontSize: 11, color: T.muted, fontStyle: "italic", lineHeight: 1.5 }}>{notes}</div>}

          {/* Actions */}
          <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 8 }}>
            {!paid ? (
              <>
                <Btn variant="success" style={{ width: "100%", justifyContent: "center" }} onClick={() => { setPaid(true); setToast("Invoice marked as paid!"); }}>
                  💳 Mark as Paid
                </Btn>
                <Btn variant="secondary" style={{ width: "100%", justifyContent: "center" }} onClick={() => setToast("Invoice sent via email!")}>
                  📧 Send to Customer
                </Btn>
              </>
            ) : (
              <div style={{ textAlign: "center", color: T.green, fontWeight: 700, fontSize: 15, padding: "8px 0" }}>
                ✓ Payment Received — {currency}{total.toFixed(2)}
              </div>
            )}
            <Btn variant="ghost" style={{ width: "100%", justifyContent: "center" }} onClick={() => setToast("PDF downloaded!")}>
              ⬇ Download PDF
            </Btn>
          </div>
        </Card>
      </div>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────
export default function App() {
  const [activeFlow, setActiveFlow] = useState(null);
  const [shopData, setShopData] = useState(null);
  const [jobData, setJobData] = useState(null);
  const [inspectData, setInspectData] = useState(null);
  const [toast, setToast] = useState("");

  // Inject global CSS once
  useEffect(() => {
    const el = document.createElement("style");
    el.textContent = GLOBAL_CSS;
    document.head.appendChild(el);
    return () => document.head.removeChild(el);
  }, []);

  const flows = [
    { id: "shop", icon: "🏪", label: "Create Your Shop", sub: "Set up your shop profile, hours & settings", color: T.blue, done: !!shopData },
    { id: "job", icon: "🔧", label: "Add a Job", sub: "New customer, vehicle & services", color: T.amber, done: !!jobData },
    { id: "inspect", icon: "🔍", label: "Work & Inspect", sub: "Log work time & run vehicle inspection", color: "#8B5CF6", done: !!inspectData },
    { id: "invoice", icon: "🧾", label: "Invoice Generator", sub: "Build, review & send the final invoice", color: T.green, done: false },
  ];

  return (
    <div style={{ minHeight: "100vh", background: T.night }}>
      {toast && <Toast msg={toast} onDone={() => setToast("")} />}

      {/* TOP NAV */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "0 32px", height: 56,
        background: "rgba(11,13,22,0.92)", backdropFilter: "blur(16px)",
        borderBottom: `1px solid ${T.border}`,
      }}>
        <div style={{ fontFamily: "'Barlow Condensed'", fontSize: 26, fontWeight: 900, letterSpacing: -0.5 }}>
          Auto<span style={{ color: T.blue }}>Drive</span>
          {shopData && <span style={{ fontSize: 13, fontWeight: 400, color: T.muted, marginLeft: 10 }}>· {shopData.name}</span>}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {flows.map(f => (
            <button key={f.id} onClick={() => setActiveFlow(f.id)} style={{
              padding: "6px 14px", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 600,
              border: `1px solid ${activeFlow === f.id ? f.color : T.border}`,
              background: activeFlow === f.id ? f.color + "18" : "transparent",
              color: activeFlow === f.id ? f.color : T.muted,
              transition: "all .2s", display: "flex", alignItems: "center", gap: 6,
            }}>
              {f.icon} {f.label}
              {f.done && <span style={{ width: 7, height: 7, borderRadius: "50%", background: T.green, display: "inline-block" }} />}
            </button>
          ))}
        </div>
      </nav>

      {/* MAIN CONTENT */}
      <main style={{ paddingTop: 80, maxWidth: 1100, margin: "0 auto", padding: "76px 24px 60px" }}>

        {/* LANDING / HOME */}
        {!activeFlow && (
          <div style={{ animation: "fadeIn .4s ease" }}>
            {/* Hero */}
            <div style={{ textAlign: "center", padding: "60px 0 50px" }}>
              <div style={{
                display: "inline-flex", alignItems: "center", gap: 8, padding: "5px 14px", borderRadius: 100,
                background: T.blueDim, border: `1px solid rgba(0,194,255,.2)`, marginBottom: 20,
                fontSize: 12, fontWeight: 700, color: T.blue, letterSpacing: 1.5, textTransform: "uppercase",
              }}>
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: T.blue, animation: "pulse 1.5s infinite", display: "inline-block" }} />
                Shop Management Platform
              </div>
              <h1 style={{ fontFamily: "'Barlow Condensed'", fontSize: "clamp(52px,8vw,88px)", fontWeight: 900, lineHeight: .95, marginBottom: 20 }}>
                Run Your Shop.<br /><span style={{ color: T.blue }}>Not Paperwork.</span>
              </h1>
              <p style={{ color: T.muted, fontSize: 18, maxWidth: 520, margin: "0 auto 36px", lineHeight: 1.65 }}>
                AutoDrive puts every repair order, inspection, and invoice in one place. Try the 4 live workflows below.
              </p>
            </div>

            {/* Workflow Cards */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 20 }}>
              {flows.map((f, i) => (
                <div key={f.id} onClick={() => setActiveFlow(f.id)} style={{
                  background: T.card, border: `1px solid ${f.done ? f.color + "50" : T.border}`,
                  borderRadius: 16, padding: 28, cursor: "pointer", transition: "all .22s",
                  position: "relative", overflow: "hidden",
                  animation: `fadeIn .4s ease ${i * 0.08}s both`,
                }} onMouseEnter={e => { e.currentTarget.style.borderColor = f.color + "80"; e.currentTarget.style.transform = "translateY(-3px)"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = f.done ? f.color + "50" : T.border; e.currentTarget.style.transform = "translateY(0)"; }}>
                  <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, transparent, ${f.color}, transparent)`, opacity: f.done ? 1 : 0.3 }} />
                  <div style={{ fontSize: 36, marginBottom: 14 }}>{f.icon}</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                    <h3 style={{ fontSize: 20, fontWeight: 800 }}>{f.label}</h3>
                    {f.done && <Badge color={T.green}>Done</Badge>}
                  </div>
                  <p style={{ color: T.muted, fontSize: 14, lineHeight: 1.6, marginBottom: 16 }}>{f.sub}</p>
                  <div style={{ color: f.color, fontWeight: 700, fontSize: 14 }}>Open workflow →</div>
                </div>
              ))}
            </div>

            {/* Stats row */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginTop: 40 }}>
              {[["12k+", "Shops"], ["3.2M", "Repair Orders"], ["$0", "To Start"], ["4.9★", "Rating"]].map(([n, l]) => (
                <div key={l} style={{ background: T.panel, border: `1px solid ${T.border}`, borderRadius: 12, padding: "20px 24px", textAlign: "center" }}>
                  <div style={{ fontFamily: "'Barlow Condensed'", fontSize: 40, fontWeight: 900, color: T.blue }}>{n}</div>
                  <div style={{ color: T.muted, fontSize: 13, marginTop: 4 }}>{l}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* WORKFLOW VIEWS */}
        {activeFlow && (
          <div style={{ animation: "fadeIn .3s ease" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 28 }}>
              <button onClick={() => setActiveFlow(null)} style={{
                background: "none", border: `1px solid ${T.border}`, color: T.muted, padding: "7px 14px",
                borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 600, fontFamily: "inherit",
              }}>← Home</button>
              <div>
                <h2 style={{ fontFamily: "'Barlow Condensed'", fontSize: 32, fontWeight: 900, lineHeight: 1 }}>
                  {flows.find(f => f.id === activeFlow)?.icon} {flows.find(f => f.id === activeFlow)?.label}
                </h2>
                <div style={{ color: T.muted, fontSize: 13 }}>{flows.find(f => f.id === activeFlow)?.sub}</div>
              </div>
            </div>

            {activeFlow === "shop" && (
              <WorkflowCreateShop onComplete={(s) => { setShopData(s); setToast("Shop created!"); setActiveFlow(null); }} />
            )}
            {activeFlow === "job" && (
              <WorkflowAddJob shop={shopData} onComplete={(j) => { setJobData(j); setToast("Job created — RO " + j.roNum); setActiveFlow(null); }} />
            )}
            {activeFlow === "inspect" && (
              <WorkflowInspect job={jobData} onComplete={(d) => { setInspectData(d); setToast("Inspection sent to customer!"); setActiveFlow("invoice"); }} />
            )}
            {activeFlow === "invoice" && (
              <WorkflowInvoice job={jobData} shop={shopData} inspectData={inspectData} />
            )}
          </div>
        )}
      </main>
    </div>
  );
}
