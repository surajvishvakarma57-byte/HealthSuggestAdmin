import { useState, useEffect } from "react";

const API = "https://rajpandith-healthsuggestionnodejsbackend.hf.space/api";
const ff = "-apple-system,BlinkMacSystemFont,'Helvetica Neue',Helvetica,'Segoe UI',sans-serif";
const B = "#5478FF";

const themeCss = `:root{--bg:#F5F7FB;--bg2:#FFFFFF;--card:#FFFFFF;--cardH:#F0F3FF;--accent:${B};--green:#16A34A;--orange:#D97706;--red:#DC2626;--purple:#7C3AED;--cyan:#0891B2;--t1:#0F172A;--t2:#475569;--t3:#94A3B8;--bdr:rgba(0,0,0,0.08);--bdrA:rgba(84,120,255,0.25);--glow:rgba(84,120,255,0.06);--shd:0 2px 12px rgba(0,0,0,0.06);--inp:rgba(0,0,0,0.03)}`;
const baseCss = `
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
input::placeholder{color:var(--t3)}
::-webkit-scrollbar{width:5px;height:5px}
::-webkit-scrollbar-thumb{background:rgba(84,120,255,0.15);border-radius:3px}
@keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
@keyframes toastIn{from{opacity:0;transform:translateX(20px)}to{opacity:1;transform:translateX(0)}}

.adm-layout{display:flex;min-height:100vh;font-family:${ff}}
.adm-sidebar{width:230px;background:var(--bg2);border-right:1px solid var(--bdr);padding:20px 0;display:flex;flex-direction:column;position:sticky;top:0;height:100vh;flex-shrink:0;z-index:50}
.adm-main{flex:1;padding:28px;overflow:auto;min-width:0}
.adm-mobile-bar{display:none;background:var(--bg2);padding:12px 16px;border-bottom:1px solid var(--bdr);align-items:center;justify-content:space-between;position:sticky;top:0;z-index:40}
.adm-overlay{display:none;position:fixed;inset:0;background:rgba(0,0,0,0.4);z-index:45}
.adm-stat-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-bottom:24px}
.adm-chart-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.adm-form-grid{display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px}
.adm-table-wrap{background:var(--card);border-radius:12px;border:1px solid var(--bdr);overflow:auto;-webkit-overflow-scrolling:touch}
.adm-table{width:100%;border-collapse:collapse;font-size:13px;min-width:700px}
.adm-page-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:24px;flex-wrap:wrap;gap:12px}

@media (max-width:1024px){
  .adm-sidebar{width:200px}
  .adm-stat-grid{grid-template-columns:repeat(2,1fr)}
  .adm-chart-grid{grid-template-columns:1fr}
  .adm-form-grid{grid-template-columns:1fr 1fr}
  .adm-main{padding:20px}
}
@media (max-width:768px){
  .adm-sidebar{position:fixed;left:-260px;width:240px;transition:left 0.3s ease;box-shadow:2px 0 20px rgba(0,0,0,0.1)}
  .adm-sidebar.open{left:0}
  .adm-overlay.show{display:block}
  .adm-mobile-bar{display:flex}
  .adm-main{padding:14px}
  .adm-stat-grid{grid-template-columns:1fr;gap:10px}
  .adm-form-grid{grid-template-columns:1fr;gap:10px}
  .adm-page-head h1{font-size:20px !important}
  .adm-page-head{margin-bottom:16px}
  .adm-search{width:100% !important}
  .adm-stat-card{padding:14px !important}
  .adm-stat-card .num{font-size:20px !important;word-break:break-word}
}
@media (max-width:480px){
  .adm-main{padding:12px}
  .adm-table{font-size:11px;min-width:600px}
}
`;

let _mem = {};
function ls(k, v) { if (arguments.length === 1) { try { return JSON.parse(localStorage.getItem(k)); } catch { return _mem[k] || null; } } try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch { if (v === null) delete _mem[k]; else _mem[k] = v; } }

async function api(path, opts = {}) { try { const r = await fetch(API + path, { ...opts, headers: { "Content-Type": "application/json" } }); return await r.json(); } catch { return { success: false, error: "offline" }; } }

function Badge({ children, color = B }) { return <span style={{ display: "inline-block", fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 6, background: color + "18", color, fontFamily: ff, whiteSpace: "nowrap" }}>{children}</span>; }

function StatCard({ label, value, delta, color = B, borderColor }) {
  return (
    <div className="adm-stat-card" style={{ background: "var(--card)", borderRadius: 12, padding: "20px 18px", border: "1px solid var(--bdr)", borderTop: `3px solid ${borderColor || color}` }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8, gap: 8 }}>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div className="num" style={{ fontSize: 32, fontWeight: 700, color: "var(--t1)", lineHeight: 1, fontFamily: ff }}>{value}</div>
          <div style={{ fontSize: 12, color: "var(--t3)", marginTop: 6, fontFamily: ff }}>{label}</div>
        </div>
        {delta && <Badge color={color}>{delta}</Badge>}
      </div>
    </div>
  );
}

function Bar({ data, lk, vk, color = B }) {
  const mx = Math.max(...data.map(d => d[vk]), 1);
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 140 }}>
      {data.map((d, i) => (
        <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
          <span style={{ fontSize: 10, color: "var(--t2)", fontWeight: 600, fontFamily: ff }}>{d[vk]}</span>
          <div style={{ width: "100%", maxWidth: 40, borderRadius: "6px 6px 2px 2px", height: `${(d[vk] / mx) * 100}%`, minHeight: 4, background: `linear-gradient(180deg,${color},${color}55)`, transition: "height 0.6s" }} />
          <span style={{ fontSize: 10, color: "var(--t3)", fontFamily: ff }}>{d[lk]}</span>
        </div>
      ))}
    </div>
  );
}

// ══════════════ LOGIN GATE ══════════════
// Default credentials — change these to your own
const ADMIN_EMAIL = "admin@policydoctor.ai";
const ADMIN_PASSWORD = "admin123";

function AdminLogin({ onLogin }) {
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = (e) => {
    e?.preventDefault();
    setErr(""); setBusy(true);
    setTimeout(() => {
      if (email.trim().toLowerCase() === ADMIN_EMAIL && pw === ADMIN_PASSWORD) {
        ls("admin_auth", { email, t: Date.now() });
        onLogin();
      } else {
        setErr("Invalid email or password");
        setBusy(false);
      }
    }, 400);
  };

  return (
    <>
      <style>{themeCss}{baseCss}</style>
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, fontFamily: ff, background: `linear-gradient(135deg, ${B}15 0%, var(--bg) 100%)` }}>
        <form onSubmit={submit} style={{ width: "100%", maxWidth: 400, background: "var(--card)", borderRadius: 16, padding: 32, boxShadow: "0 10px 40px rgba(84,120,255,0.12)", border: "1px solid var(--bdr)" }}>
          <div style={{ textAlign: "center", marginBottom: 28 }}>
            <div style={{ width: 56, height: 56, borderRadius: 14, background: B, display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 22, fontWeight: 800, color: "#fff", marginBottom: 14, boxShadow: "0 6px 20px rgba(84,120,255,0.3)" }}>P</div>
            <h1 style={{ fontSize: 22, fontWeight: 700, color: "var(--t1)", marginBottom: 4 }}>PolicyDoctor<span style={{ color: B }}>AI</span></h1>
            <div style={{ fontSize: 12, color: "var(--t3)", letterSpacing: "0.08em", textTransform: "uppercase", fontWeight: 600 }}>Admin Login</div>
          </div>

          <div style={{ marginBottom: 14 }}>
            <label style={{ display: "block", fontSize: 11, fontWeight: 600, color: "var(--t3)", marginBottom: 6, textTransform: "uppercase" }}>Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required style={{ width: "100%", padding: "12px 14px", borderRadius: 10, border: "1px solid var(--bdr)", background: "var(--inp)", color: "var(--t1)", fontSize: 14, fontFamily: ff, outline: "none", boxSizing: "border-box" }} />
          </div>

          <div style={{ marginBottom: 14 }}>
            <label style={{ display: "block", fontSize: 11, fontWeight: 600, color: "var(--t3)", marginBottom: 6, textTransform: "uppercase" }}>Password</label>
            <input type="password" value={pw} onChange={e => setPw(e.target.value)} required style={{ width: "100%", padding: "12px 14px", borderRadius: 10, border: "1px solid var(--bdr)", background: "var(--inp)", color: "var(--t1)", fontSize: 14, fontFamily: ff, outline: "none", boxSizing: "border-box" }} />
          </div>

          {err && <div style={{ padding: "10px 12px", borderRadius: 8, background: "rgba(220,38,38,0.08)", color: "var(--red)", fontSize: 12, marginBottom: 14, fontWeight: 500 }}>{err}</div>}

          <button type="submit" disabled={busy} style={{ width: "100%", padding: "13px 0", borderRadius: 10, border: "none", background: B, color: "#fff", fontSize: 14, fontWeight: 700, cursor: busy ? "wait" : "pointer", fontFamily: ff, opacity: busy ? 0.7 : 1, boxShadow: "0 4px 12px rgba(84,120,255,0.3)" }}>{busy ? "Signing in..." : "Sign In"}</button>
        </form>
      </div>
    </>
  );
}

export default function App() {
  const [authed, setAuthed] = useState(() => !!ls("admin_auth"));
  if (!authed) return <AdminLogin onLogin={() => setAuthed(true)} />;
  return <AdminPanel onLogout={() => { ls("admin_auth", null); setAuthed(false); }} />;
}

function AdminPanel({ onLogout }) {
  const [tab, setTab] = useState("dashboard");
  const [plans, setPlans] = useState([]);
  const [users, setUsers] = useState([]);
  const [toast, setToast] = useState(null);
  const [search, setSearch] = useState("");
  const [apiOk, setApiOk] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [editPlan, setEditPlan] = useState(null);
  const [newPlan, setNewPlan] = useState({ name: "", ins: "", csr: "", rat: "", hosp: "", tag: "" });
  const [chatLogs, setChatLogs] = useState([]);
  const [sideOpen, setSideOpen] = useState(false);

  const showToast = (m) => { setToast(m); setTimeout(() => setToast(null), 3000); };

  useEffect(() => {
    (async () => {
      const pr = await api("/plans");
      if (pr.success && pr.data?.length > 0) {
        setPlans(pr.data.map(p => ({ pid: p.planId || p._id, name: p.name, ins: p.insurer, csr: p.csr, rat: p.rating, hosp: p.networkHospitals, tag: p.tag, on: p.isActive !== false, url: p.policyUrl })));
        setApiOk(true);
      }
      const ur = await api("/dev/admin/users");
      if (ur.success && ur.data) setUsers(ur.data);
      const cl = await api("/dev/admin/chatlogs");
      if (cl.success && cl.data) setChatLogs(cl.data);
    })();
  }, []);

  useEffect(() => {
    const iv = setInterval(async () => {
      const ur = await api("/dev/admin/users");
      if (ur.success && ur.data) setUsers(ur.data);
      const cl = await api("/dev/admin/chatlogs");
      if (cl.success && cl.data) setChatLogs(cl.data);
    }, 10000);
    return () => clearInterval(iv);
  }, []);

  const togglePlan = async (pid) => { const plan = plans.find(p => p.pid === pid); if (!plan) return; const nx = !plan.on; if (apiOk) { if (nx) await api(`/dev/plans/${pid}`, { method: "PUT", body: JSON.stringify({ isActive: true }) }); else await api(`/dev/plans/${pid}`, { method: "DELETE" }); } setPlans(ps => ps.map(p => p.pid === pid ? { ...p, on: nx } : p)); showToast(`${plan.name} ${nx ? "activated" : "deactivated"}`); };
  const deletePlan = async (pid) => { const plan = plans.find(p => p.pid === pid); if (!plan) return; if (apiOk) await api(`/dev/plans/${pid}`, { method: "DELETE" }); setPlans(ps => ps.filter(p => p.pid !== pid)); showToast(`${plan.name} deleted`); };
  const addPlan = async () => { if (!newPlan.name || !newPlan.ins) { showToast("Name and insurer required"); return; } const p = { pid: "custom_" + Date.now(), name: newPlan.name, ins: newPlan.ins, csr: parseFloat(newPlan.csr) || 90, rat: parseFloat(newPlan.rat) || 4.0, hosp: parseInt(newPlan.hosp) || 5000, tag: newPlan.tag || "New", on: true }; setPlans(ps => [...ps, p]); setNewPlan({ name: "", ins: "", csr: "", rat: "", hosp: "", tag: "" }); setShowAdd(false); showToast(`${p.name} added`); };
  const saveEdit = () => { if (!editPlan) return; setPlans(ps => ps.map(p => p.pid === editPlan.pid ? editPlan : p)); if (apiOk) api(`/dev/plans/${editPlan.pid}`, { method: "PUT", body: JSON.stringify({ name: editPlan.name, insurer: editPlan.ins, csr: editPlan.csr, rating: editPlan.rat, networkHospitals: editPlan.hosp, tag: editPlan.tag }) }); showToast(`${editPlan.name} updated`); setEditPlan(null); };
  const terminateUser = async (userId) => { if (apiOk) await api(`/dev/admin/users/${userId}`, { method: "DELETE" }); setUsers(us => us.filter(u => (u._id || u.id) !== userId)); showToast("User deleted from database"); };

  const ac = plans.filter(p => p.on).length;
  const fU = users.filter(u => { const s = search.toLowerCase(); return (u.name || "").toLowerCase().includes(s) || (u.email || "").toLowerCase().includes(s); });
  const daily = [{ d: "Mon", c: 128 }, { d: "Tue", c: 145 }, { d: "Wed", c: 132 }, { d: "Thu", c: 168 }, { d: "Fri", c: 191 }, { d: "Sat", c: 176 }, { d: "Sun", c: 156 }];

  const inp = (label, value, onChange, ph) => (
    <div>
      <label style={{ display: "block", fontSize: 11, fontWeight: 600, color: "var(--t3)", marginBottom: 4, textTransform: "uppercase", fontFamily: ff }}>{label}</label>
      <input value={value} onChange={e => onChange(e.target.value)} placeholder={ph} style={{ width: "100%", padding: "8px 12px", borderRadius: 8, border: "1px solid var(--bdr)", background: "var(--inp)", color: "var(--t1)", fontSize: 13, fontFamily: ff, outline: "none", boxSizing: "border-box" }} />
    </div>
  );

  const navItems = [{ type: "h", l: "OVERVIEW" }, { id: "dashboard", l: "Dashboard", i: "📊" }, { type: "h", l: "MANAGEMENT" }, { id: "plans", l: "Plans", i: "📋" }, { id: "users", l: "Users", i: "👥" }, { id: "queries", l: "Queries", i: "💬" }, { type: "h", l: "SETTINGS" }, { id: "settings", l: "Settings", i: "⚙️" }];

  return (
    <>
      <style>{themeCss}{baseCss}</style>
      <div className="adm-layout" style={{ background: "var(--bg)", color: "var(--t1)" }}>
        {toast && <div style={{ position: "fixed", top: 20, right: 20, zIndex: 9999, padding: "12px 20px", borderRadius: 10, background: B, color: "#fff", fontSize: 13, fontWeight: 600, boxShadow: "0 4px 20px rgba(84,120,255,0.4)", animation: "toastIn 0.3s ease", maxWidth: "calc(100vw - 40px)", fontFamily: ff }}>{toast}</div>}

        <div className={`adm-overlay ${sideOpen ? "show" : ""}`} onClick={() => setSideOpen(false)} />

        <aside className={`adm-sidebar ${sideOpen ? "open" : ""}`}>
          <div style={{ padding: "0 20px", marginBottom: 28 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 36, height: 36, borderRadius: 9, display: "flex", alignItems: "center", justifyContent: "center", background: B, fontSize: 14, fontWeight: 800, color: "#fff" }}>P</div>
              <div>
                <div style={{ fontSize: 15, fontWeight: 700 }}>PolicyDoctor<span style={{ color: B }}>AI</span></div>
                <div style={{ fontSize: 9, color: "var(--t3)", letterSpacing: "0.08em", textTransform: "uppercase" }}>Admin Panel</div>
              </div>
            </div>
          </div>
          <nav style={{ flex: 1, overflow: "auto" }}>
            {navItems.map((item, i) => {
              if (item.type === "h") return <div key={i} style={{ padding: "16px 20px 6px", fontSize: 10, fontWeight: 700, color: "var(--t3)", letterSpacing: "0.1em", fontFamily: ff }}>{item.l}</div>;
              return (
                <button key={item.id} onClick={() => { setTab(item.id); setSideOpen(false); }} style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "10px 20px", border: "none", background: tab === item.id ? B + "15" : "transparent", borderLeft: tab === item.id ? "3px solid " + B : "3px solid transparent", color: tab === item.id ? B : "var(--t2)", fontSize: 13, fontWeight: tab === item.id ? 600 : 400, cursor: "pointer", fontFamily: ff }}>
                  <span style={{ fontSize: 16 }}>{item.i}</span>{item.l}
                </button>
              );
            })}
          </nav>
          <div style={{ padding: "14px 20px", borderTop: "1px solid var(--bdr)", display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: B, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: "#fff" }}>A</div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 600 }}>Admin</div>
                <div style={{ fontSize: 10, color: "var(--t3)" }}>policydoctor.ai</div>
              </div>
            </div>
            <button onClick={() => { if (window.confirm("Sign out of admin panel?")) onLogout(); }} style={{ width: "100%", padding: "8px 0", borderRadius: 8, border: "1px solid rgba(220,38,38,0.2)", background: "rgba(220,38,38,0.06)", color: "var(--red)", fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: ff, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
              <span>↩</span> Sign Out
            </button>
          </div>
        </aside>

        <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
          <div className="adm-mobile-bar">
            <button onClick={() => setSideOpen(true)} style={{ background: "transparent", border: "none", fontSize: 22, cursor: "pointer", color: "var(--t1)", padding: 4 }}>☰</button>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: 28, height: 28, borderRadius: 7, background: B, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 800, color: "#fff" }}>P</div>
              <div style={{ fontSize: 14, fontWeight: 700, fontFamily: ff }}>PolicyDoctor<span style={{ color: B }}>AI</span></div>
            </div>
            <button onClick={() => { if (window.confirm("Sign out of admin panel?")) onLogout(); }} title="Sign out" style={{ width: 28, height: 28, borderRadius: 7, background: B, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700, color: "#fff", border: "none", cursor: "pointer" }}>A</button>
          </div>

          <main className="adm-main">
            {tab === "dashboard" && (<div style={{ animation: "fadeUp 0.4s" }}>
              <div className="adm-page-head">
                <div>
                  <h1 style={{ fontSize: 26, fontWeight: 700, marginBottom: 4, fontFamily: ff }}>Dashboard</h1>
                  <p style={{ fontSize: 13, color: "var(--t3)", fontFamily: ff }}>{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
                </div>
                <button onClick={() => window.location.reload()} style={{ padding: "8px 16px", borderRadius: 8, border: "none", background: B, color: "#fff", fontSize: 12, cursor: "pointer", fontFamily: ff }}>↻ Refresh</button>
              </div>
              <div className="adm-stat-grid">
                <StatCard value={ac.toString()} label="Active Plans" delta="Live" color="var(--green)" borderColor="var(--green)" />
                <StatCard value={plans.length.toString()} label="Total Plans" color="var(--orange)" borderColor="var(--orange)" />
                <StatCard value={users.length.toString()} label="Registered Users" color="var(--purple)" borderColor="var(--purple)" />
                <StatCard value={apiOk ? "Connected" : "Offline"} label="API Status" color={apiOk ? "var(--cyan)" : "var(--red)"} borderColor={apiOk ? "var(--cyan)" : "var(--red)"} />
              </div>
              <div className="adm-chart-grid">
                <div style={{ background: "var(--card)", borderRadius: 12, padding: 22, border: "1px solid var(--bdr)" }}>
                  <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16, fontFamily: ff }}>Daily Queries</h3>
                  <Bar data={daily} lk="d" vk="c" color={B} />
                </div>
                <div style={{ background: "var(--card)", borderRadius: 12, padding: 22, border: "1px solid var(--bdr)" }}>
                  <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16, fontFamily: ff }}>Recent Users</h3>
                  {users.length === 0 ? <div style={{ color: "var(--t3)", fontSize: 13, padding: 20, textAlign: "center" }}>No users yet</div>
                    : users.slice(0, 5).map((u, i) => (
                      <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: i < Math.min(users.length, 5) - 1 ? "1px solid var(--bdr)" : "none" }}>
                        <div style={{ width: 32, height: 32, borderRadius: 8, background: [B, "var(--green)", "var(--orange)", "var(--purple)", "var(--cyan)"][i % 5], display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, color: "#fff", flexShrink: 0 }}>{(u.name || u.email || "U")[0].toUpperCase()}</div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: 13, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{u.name || "User"}</div>
                          <div style={{ fontSize: 11, color: "var(--t3)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{u.email}</div>
                        </div>
                        <Badge color="var(--green)">active</Badge>
                      </div>
                    ))}
                </div>
              </div>
            </div>)}

            {tab === "plans" && (<div style={{ animation: "fadeUp 0.4s" }}>
              <div className="adm-page-head">
                <div>
                  <h1 style={{ fontSize: 26, fontWeight: 700, marginBottom: 4, fontFamily: ff }}>Plans Management</h1>
                  <p style={{ fontSize: 13, color: "var(--t3)", fontFamily: ff }}>{ac} active · {plans.length - ac} deactivated</p>
                </div>
                <button onClick={() => setShowAdd(!showAdd)} style={{ padding: "10px 20px", borderRadius: 10, border: "none", background: B, color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: ff }}>+ Add New Plan</button>
              </div>
              {showAdd && (
                <div style={{ background: "var(--card)", borderRadius: 12, padding: 22, border: "1px solid var(--bdrA)", marginBottom: 20 }}>
                  <h3 style={{ fontSize: 15, fontWeight: 700, color: B, marginBottom: 14, fontFamily: ff }}>Add New Plan</h3>
                  <div className="adm-form-grid">
                    {inp("Plan Name", newPlan.name, v => setNewPlan(p => ({ ...p, name: v })), "e.g. TATA AIG Medicare")}
                    {inp("Insurer", newPlan.ins, v => setNewPlan(p => ({ ...p, ins: v })), "e.g. TATA AIG")}
                    {inp("CSR %", newPlan.csr, v => setNewPlan(p => ({ ...p, csr: v })), "e.g. 92.5")}
                    {inp("Rating", newPlan.rat, v => setNewPlan(p => ({ ...p, rat: v })), "e.g. 4.2")}
                    {inp("Hospitals", newPlan.hosp, v => setNewPlan(p => ({ ...p, hosp: v })), "e.g. 8000")}
                    {inp("Tag", newPlan.tag, v => setNewPlan(p => ({ ...p, tag: v })), "e.g. Best New Plan")}
                  </div>
                  <div style={{ display: "flex", gap: 10, marginTop: 14, flexWrap: "wrap" }}>
                    <button onClick={addPlan} style={{ padding: "10px 24px", borderRadius: 8, border: "none", background: B, color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: ff }}>Add Plan</button>
                    <button onClick={() => setShowAdd(false)} style={{ padding: "10px 24px", borderRadius: 8, border: "1px solid var(--bdr)", background: "transparent", color: "var(--t3)", fontSize: 13, cursor: "pointer", fontFamily: ff }}>Cancel</button>
                  </div>
                </div>
              )}
              {editPlan && (
                <div style={{ background: "var(--card)", borderRadius: 12, padding: 22, border: "1px solid var(--orange)", marginBottom: 20 }}>
                  <h3 style={{ fontSize: 15, fontWeight: 700, color: "var(--orange)", marginBottom: 14, fontFamily: ff }}>Edit: {editPlan.name}</h3>
                  <div className="adm-form-grid">
                    {inp("Name", editPlan.name, v => setEditPlan(p => ({ ...p, name: v })), "")}
                    {inp("Insurer", editPlan.ins, v => setEditPlan(p => ({ ...p, ins: v })), "")}
                    {inp("CSR", editPlan.csr, v => setEditPlan(p => ({ ...p, csr: v })), "")}
                    {inp("Rating", editPlan.rat, v => setEditPlan(p => ({ ...p, rat: v })), "")}
                    {inp("Hospitals", editPlan.hosp, v => setEditPlan(p => ({ ...p, hosp: v })), "")}
                    {inp("Tag", editPlan.tag, v => setEditPlan(p => ({ ...p, tag: v })), "")}
                  </div>
                  <div style={{ display: "flex", gap: 10, marginTop: 14, flexWrap: "wrap" }}>
                    <button onClick={saveEdit} style={{ padding: "10px 24px", borderRadius: 8, border: "none", background: "var(--orange)", color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: ff }}>Save</button>
                    <button onClick={() => setEditPlan(null)} style={{ padding: "10px 24px", borderRadius: 8, border: "1px solid var(--bdr)", background: "transparent", color: "var(--t3)", fontSize: 13, cursor: "pointer", fontFamily: ff }}>Cancel</button>
                  </div>
                </div>
              )}
              <div className="adm-table-wrap">
                <table className="adm-table">
                  <thead>
                    <tr>{["Plan Name", "CSR", "Rating", "Hospitals", "Tag", "Status", "Actions"].map(h => <th key={h} style={{ padding: "14px 16px", textAlign: "left", color: "var(--t3)", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.05em", borderBottom: "1px solid var(--bdr)", fontWeight: 600, whiteSpace: "nowrap" }}>{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {plans.map((p, i) => (
                      <tr key={p.pid} style={{ background: i % 2 ? "var(--card)" : "transparent", opacity: p.on ? 1 : 0.45 }}>
                        <td style={{ padding: "14px 16px", borderBottom: "1px solid var(--bdr)" }}>
                          <div style={{ fontWeight: 600, color: "var(--t1)" }}>{p.name}</div>
                          <div style={{ fontSize: 11, color: "var(--t3)" }}>{p.ins}</div>
                        </td>
                        <td style={{ padding: "14px 16px", borderBottom: "1px solid var(--bdr)" }}>
                          <span style={{ color: p.csr > 93 ? "var(--green)" : p.csr > 90 ? "var(--orange)" : "var(--red)", fontWeight: 600 }}>{p.csr}%</span>
                        </td>
                        <td style={{ padding: "14px 16px", borderBottom: "1px solid var(--bdr)", color: "var(--orange)" }}>⭐ {p.rat}</td>
                        <td style={{ padding: "14px 16px", borderBottom: "1px solid var(--bdr)", color: "var(--t2)" }}>{(p.hosp || 0).toLocaleString()}</td>
                        <td style={{ padding: "14px 16px", borderBottom: "1px solid var(--bdr)" }}><Badge>{p.tag}</Badge></td>
                        <td style={{ padding: "14px 16px", borderBottom: "1px solid var(--bdr)" }}><Badge color={p.on ? "var(--green)" : "var(--red)"}>{p.on ? "active" : "hidden"}</Badge></td>
                        <td style={{ padding: "14px 16px", borderBottom: "1px solid var(--bdr)" }}>
                          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                            <button onClick={() => setEditPlan({ ...p })} style={{ padding: "5px 12px", borderRadius: 6, border: "1px solid var(--bdr)", background: "transparent", color: B, fontSize: 11, fontWeight: 600, cursor: "pointer", fontFamily: ff }}>Edit</button>
                            <button onClick={() => togglePlan(p.pid)} style={{ padding: "5px 12px", borderRadius: 6, border: "none", cursor: "pointer", fontSize: 11, fontWeight: 600, fontFamily: ff, background: p.on ? "rgba(239,68,68,0.12)" : "rgba(34,197,94,0.12)", color: p.on ? "var(--red)" : "var(--green)" }}>{p.on ? "Deactivate" : "Activate"}</button>
                            <button onClick={() => deletePlan(p.pid)} style={{ padding: "5px 12px", borderRadius: 6, border: "none", cursor: "pointer", fontSize: 11, fontWeight: 600, fontFamily: ff, background: "rgba(239,68,68,0.12)", color: "var(--red)" }}>Delete</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>)}

            {tab === "users" && (<div style={{ animation: "fadeUp 0.4s" }}>
              <div className="adm-page-head">
                <div>
                  <h1 style={{ fontSize: 26, fontWeight: 700, marginBottom: 4, fontFamily: ff }}>User Management</h1>
                  <p style={{ fontSize: 13, color: "var(--t3)", fontFamily: ff }}>{users.length} registered · {apiOk ? "Live from MongoDB" : "Offline"}</p>
                </div>
                <input className="adm-search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search users..." style={{ padding: "9px 14px", borderRadius: 8, border: "1px solid var(--bdr)", background: "var(--inp)", color: "var(--t1)", fontSize: 13, fontFamily: ff, outline: "none", width: 240 }} />
              </div>
              {users.length === 0 ? (
                <div style={{ background: "var(--card)", borderRadius: 12, padding: 50, border: "1px solid var(--bdr)", textAlign: "center" }}>
                  <div style={{ fontSize: 44, marginBottom: 14 }}>👥</div>
                  <div style={{ fontSize: 17, fontWeight: 600, color: "var(--t2)", marginBottom: 8, fontFamily: ff }}>No users registered yet</div>
                  <div style={{ fontSize: 13, color: "var(--t3)", fontFamily: ff }}>When users create accounts, they appear here.</div>
                </div>
              ) : (
                <div className="adm-table-wrap">
                  <table className="adm-table">
                    <thead>
                      <tr>{["User", "Email", "Password", "Role", "Joined", "Status", "Action"].map(h => <th key={h} style={{ padding: "14px 16px", textAlign: "left", color: "var(--t3)", fontSize: 11, textTransform: "uppercase", borderBottom: "1px solid var(--bdr)", fontWeight: 600, whiteSpace: "nowrap" }}>{h}</th>)}</tr>
                    </thead>
                    <tbody>
                      {fU.map((u, i) => (
                        <tr key={i} style={{ background: i % 2 ? "var(--card)" : "transparent" }}>
                          <td style={{ padding: "12px 16px", borderBottom: "1px solid var(--bdr)" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                              <div style={{ width: 34, height: 34, borderRadius: 8, background: [B, "var(--green)", "var(--orange)", "var(--purple)", "var(--cyan)"][i % 5], display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: "#fff", flexShrink: 0 }}>{(u.name || u.email || "U")[0].toUpperCase()}</div>
                              <div style={{ fontWeight: 600 }}>{u.name || "User"}</div>
                            </div>
                          </td>
                          <td style={{ padding: "12px 16px", borderBottom: "1px solid var(--bdr)", color: "var(--t2)" }}>{u.email}</td>
                          <td style={{ padding: "12px 16px", borderBottom: "1px solid var(--bdr)", color: "var(--t3)", fontSize: 11, fontFamily: "monospace" }}>{u.password ? u.password.substring(0, 20) + "..." : "—"}</td>
                          <td style={{ padding: "12px 16px", borderBottom: "1px solid var(--bdr)" }}><Badge color={u.role === "admin" ? "var(--purple)" : B}>{u.role || "user"}</Badge></td>
                          <td style={{ padding: "12px 16px", borderBottom: "1px solid var(--bdr)", color: "var(--t3)", fontSize: 11, whiteSpace: "nowrap" }}>{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "—"}</td>
                          <td style={{ padding: "12px 16px", borderBottom: "1px solid var(--bdr)" }}><Badge color="var(--green)">active</Badge></td>
                          <td style={{ padding: "12px 16px", borderBottom: "1px solid var(--bdr)" }}>
                            <button onClick={() => terminateUser(u._id || u.id)} style={{ padding: "5px 14px", borderRadius: 6, border: "none", cursor: "pointer", fontSize: 11, fontWeight: 600, fontFamily: ff, background: "rgba(239,68,68,0.12)", color: "var(--red)" }}>Terminate</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>)}

            {tab === "queries" && (<div style={{ animation: "fadeUp 0.4s" }}>
              <div className="adm-page-head">
                <div>
                  <h1 style={{ fontSize: 26, fontWeight: 700, marginBottom: 4, fontFamily: ff }}>Chat Queries</h1>
                  <p style={{ fontSize: 13, color: "var(--t3)", fontFamily: ff }}>{chatLogs.length} conversations · {apiOk ? "Live from MongoDB" : "Offline"}</p>
                </div>
                <button onClick={async () => { if (window.confirm("Delete ALL chat logs?")) { await api("/dev/admin/chatlogs", { method: "DELETE" }); setChatLogs([]); showToast("All chat logs cleared"); } }} style={{ padding: "8px 16px", borderRadius: 8, border: "none", background: "rgba(239,68,68,0.12)", color: "var(--red)", fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: ff }}>Clear All</button>
              </div>
              {chatLogs.length === 0 ? (
                <div style={{ background: "var(--card)", borderRadius: 12, padding: 50, border: "1px solid var(--bdr)", textAlign: "center" }}>
                  <div style={{ fontSize: 44, marginBottom: 14 }}>💬</div>
                  <div style={{ fontSize: 17, fontWeight: 600, color: "var(--t2)", marginBottom: 8, fontFamily: ff }}>No chat queries yet</div>
                  <div style={{ fontSize: 13, color: "var(--t3)", fontFamily: ff }}>When users chat with the AI assistant, conversations appear here.</div>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {chatLogs.map((log, i) => (
                    <div key={log._id || i} style={{ background: "var(--card)", borderRadius: 12, padding: 18, border: "1px solid var(--bdr)" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, gap: 10, flexWrap: "wrap" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0, flex: 1 }}>
                          <div style={{ width: 34, height: 34, borderRadius: 8, background: B, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: "#fff", flexShrink: 0 }}>{(log.userName || "G")[0].toUpperCase()}</div>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: 13, fontWeight: 600 }}>{log.userName || "Guest"}</div>
                            <div style={{ fontSize: 11, color: "var(--t3)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{log.userEmail || "No email"} · {log.createdAt ? new Date(log.createdAt).toLocaleString() : ""}</div>
                          </div>
                        </div>
                        <button onClick={async () => { await api(`/dev/admin/chatlogs/${log._id}`, { method: "DELETE" }); setChatLogs(cl => cl.filter(c => c._id !== log._id)); showToast("Query deleted"); }} style={{ padding: "5px 12px", borderRadius: 6, border: "none", cursor: "pointer", fontSize: 11, fontWeight: 600, fontFamily: ff, background: "rgba(239,68,68,0.12)", color: "var(--red)" }}>Delete</button>
                      </div>
                      <div style={{ padding: "10px 14px", borderRadius: 8, background: B + "0D", border: "1px solid " + B + "22", marginBottom: 8 }}>
                        <div style={{ fontSize: 10, color: B, fontWeight: 600, marginBottom: 4 }}>USER QUERY</div>
                        <div style={{ fontSize: 13, color: "var(--t1)", lineHeight: 1.5, wordBreak: "break-word" }}>{log.userMessage}</div>
                      </div>
                      <div style={{ padding: "10px 14px", borderRadius: 8, background: "var(--inp)", border: "1px solid var(--bdr)" }}>
                        <div style={{ fontSize: 10, color: "var(--green)", fontWeight: 600, marginBottom: 4 }}>AI RESPONSE</div>
                        <div style={{ fontSize: 13, color: "var(--t2)", lineHeight: 1.5, wordBreak: "break-word" }}>{log.aiResponse}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>)}

            {tab === "settings" && (<div style={{ animation: "fadeUp 0.4s", maxWidth: 640 }}>
              <h1 style={{ fontSize: 26, fontWeight: 700, marginBottom: 24, fontFamily: ff }}>Settings</h1>
              {[{ t: "API Configuration", items: [{ l: "Backend URL", v: API }, { l: "Status", v: apiOk ? "Connected" : "In-Memory Mode" }] }, { t: "Recommendation Engine", items: [{ l: "Max Results", v: "5" }, { l: "Medical Inflation", v: "14%" }] }, { t: "Data Sources", items: [{ l: "IRDAI Updated", v: "Jan 2026" }, { l: "Sources", v: "PolicyBazaar, Ditto, Beshak" }] }].map((s, i) => (
                <div key={i} style={{ background: "var(--card)", borderRadius: 12, padding: 22, border: "1px solid var(--bdr)", marginBottom: 14 }}>
                  <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16, color: B, fontFamily: ff }}>{s.t}</h3>
                  {s.items.map((it, j) => (
                    <div key={j} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: j < s.items.length - 1 ? "1px solid var(--bdr)" : "none", gap: 10, flexWrap: "wrap" }}>
                      <span style={{ fontSize: 13, color: "var(--t2)", fontFamily: ff }}>{it.l}</span>
                      <span style={{ fontSize: 13, fontWeight: 600, color: "var(--t1)", fontFamily: ff, wordBreak: "break-all", textAlign: "right" }}>{it.v}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>)}
          </main>
        </div>
      </div>
    </>
  );
}