"use client";

import { useEffect, useMemo, useState } from "react";
import { onAuthStateChanged, signInWithPopup, signOut, User } from "firebase/auth";
import { collection, onSnapshot, doc, writeBatch } from "firebase/firestore";
import { auth, db, googleProvider } from "@/lib/firebase";
import { ArrowLeft, CalendarClock, LogIn, LogOut, RefreshCw } from "lucide-react";

const ADMINS = ["zaradigitalseva@gmail.com", "ngogrant454@gmail.com"];
type Row = { id: string; businessName?: string; ownerName?: string; mobile?: string; ownerEmail?: string; status?: string; subscriptionDays?: number; approvedAt?: any; expiresAt?: any };
function ms(v: any): number | null {
  if (!v) return null;
  if (typeof v.toMillis === "function") return v.toMillis();
  if (typeof v.seconds === "number") return v.seconds * 1000;
  const n = new Date(v).getTime(); return Number.isFinite(n) ? n : null;
}
function date(v: any) { const n = ms(v); return n === null ? "—" : new Date(n).toLocaleString("hi-IN"); }

export default function AdminSubscriptionsPage() {
  const [user,setUser] = useState<User|null>(null); const [ready,setReady] = useState(false);
  const [rows,setRows] = useState<Row[]>([]); const [error,setError] = useState("");
  const [filter,setFilter] = useState("all"); const [busy,setBusy] = useState("");
  const admin = !!user?.email && ADMINS.includes(user.email.toLowerCase());
  useEffect(()=>onAuthStateChanged(auth,u=>{setUser(u);setReady(true);}),[]);
  useEffect(()=>{if(!admin)return;return onSnapshot(collection(db,"businessApplications"),s=>{setRows(s.docs.map(d=>({id:d.id,...d.data()} as Row)));setError("");},e=>{console.error(e);setError("सदस्यता रिकॉर्ड नहीं पढ़े जा सके। Firebase Rules जाँचें।");});},[admin]);
  const approved = useMemo(()=>rows.filter(r=>r.status==="approved").map(r=>({...r,expired:ms(r.expiresAt)===null||ms(r.expiresAt)!<=Date.now()})),[rows]);
  const shown = approved.filter(r=>filter==="all"||(filter==="active"&&!r.expired)||(filter==="expired"&&r.expired)).sort((a,b)=>(ms(a.expiresAt)||0)-(ms(b.expiresAt)||0));

  const renew = async (r: Row) => {
    const raw = window.prompt("भुगतान बाहर से प्राप्त और सत्यापित करने के बाद कितने दिन जोड़ने हैं? (1 से 3650)", "30");
    if (raw === null) return;
    const days = Number(raw);
    if (!Number.isInteger(days) || days < 1 || days > 3650) { setError("अवधि 1 से 3650 पूरे दिन के बीच रखें।"); return; }
    if (!window.confirm(r.businessName+" की सदस्यता में "+days+" दिन जोड़ें? केवल प्राप्त और सत्यापित भुगतान के बाद पुष्टि करें।")) return;
    setBusy(r.id); setError("");
    try {
      const now = Date.now();
      const base = Math.max(ms(r.expiresAt) || 0, now);
      const expiry = new Date(base + days * 86400000);
      const batch = writeBatch(db);
      batch.update(doc(db,"businessApplications",r.id), {
        expiresAt: expiry,
        subscriptionDays: (Number(r.subscriptionDays)||0) + days
      });
      batch.update(doc(db,"businesses",r.id), { expiresAt: expiry, status: "live" });
      await batch.commit();
    } catch (e) {
      console.error(e);
      setError("रिन्यूअल सेव नहीं हुआ। Firestore Rules प्रकाशित हैं और संबंधित बिज़नेस रिकॉर्ड मौजूद है या नहीं जाँचें।");
    } finally { setBusy(""); }
  };

  if(!ready)return <main className="register-page"><div className="register-card">लोड हो रहा है…</div></main>;
  if(!user)return <main className="register-page"><div className="register-card"><h1>Admin Login</h1><button className="register-submit" onClick={()=>signInWithPopup(auth,googleProvider)}><LogIn size={17}/> Google Login</button></div></main>;
  if(!admin)return <main className="register-page"><div className="register-card"><h1>Access नहीं मिला</h1><p>{user.email}</p><button className="register-submit" onClick={()=>signOut(auth)}>Logout</button></div></main>;
  return <main className="register-page"><div className="register-wrap">
    <a className="register-back" href="/admin"><ArrowLeft size={17}/> Admin Dashboard</a>
    <section className="register-card">
      <div className="register-heading"><span className="register-icon"><CalendarClock size={25}/></span><div><span className="section-kicker">ZARA SMART SUPER ADMIN</span><h1>Subscription & Expired</h1><p>सदस्यता देखें और भुगतान अलग से सत्यापित करने के बाद अवधि बढ़ाएँ। जल्दी रिन्यू करने पर बची हुई अवधि भी सुरक्षित रहेगी।</p></div></div>
      <div className="register-account">लॉगिन: {user.email}<button className="admin-logout" onClick={()=>signOut(auth)}><LogOut size={15}/> Logout</button></div>
      <div className="admin-registration-summary"><span>कुल मंज़ूर <b>{approved.length}</b></span><span>चालू <b>{approved.filter(r=>!r.expired).length}</b></span><span>समाप्त <b>{approved.filter(r=>r.expired).length}</b></span></div>
      <div className="business-filter-bar"><select value={filter} onChange={e=>setFilter(e.target.value)} aria-label="सदस्यता फ़िल्टर"><option value="all">सभी सदस्यताएँ</option><option value="active">चालू</option><option value="expired">समाप्त</option></select></div>
      {error&&<div className="register-notice">{error}</div>}
      {!error&&shown.length===0&&<div className="admin-empty">इस फ़िल्टर में कोई सदस्यता नहीं मिली।</div>}
      <div className="admin-app-list">{shown.map(r=><article className="admin-app-card" key={r.id}>
        <div className="admin-app-head"><div><strong>{r.businessName||"बिज़नेस"}</strong><small>{r.ownerName||"मालिक का नाम नहीं"} · {r.ownerEmail||""}</small></div><span className={"admin-app-status "+(r.expired?"rejected":"approved")}>{r.expired?"समाप्त":"चालू"}</span></div>
        <div className="admin-app-details"><p><b>मोबाइल:</b> {r.mobile||"—"}</p><p><b>कुल दी गई अवधि:</b> {r.subscriptionDays ? r.subscriptionDays+" दिन" : "—"}</p><p><b>मंज़ूरी तारीख:</b> {date(r.approvedAt)}</p><p><b>समाप्ति तारीख:</b> {date(r.expiresAt)}</p><p className="admin-app-id">Application ID: {r.id}</p></div>
        <button className="register-submit" disabled={!!busy} onClick={()=>renew(r)}><RefreshCw size={16}/>{busy===r.id?"सेव हो रहा है…":"भुगतान सत्यापित · रिन्यू करें"}</button>
      </article>)}</div>
      <p className="register-note">यह मैन्युअल Admin रिन्यूअल है। वेबसाइट भुगतान अपने-आप नहीं लेती और कोई भुगतान सत्यापित नहीं करती।</p>
    </section>
  </div></main>;
}
