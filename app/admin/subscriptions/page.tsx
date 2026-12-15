"use client";

import { useEffect, useMemo, useState } from "react";
import { onAuthStateChanged, signInWithPopup, signOut, User } from "firebase/auth";
import { collection, onSnapshot } from "firebase/firestore";
import { auth, db, googleProvider } from "@/lib/firebase";
import { ArrowLeft, CalendarClock, LogIn, LogOut } from "lucide-react";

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
  const [filter,setFilter] = useState("all");
  const admin = !!user?.email && ADMINS.includes(user.email.toLowerCase());
  useEffect(()=>onAuthStateChanged(auth,u=>{setUser(u);setReady(true);}),[]);
  useEffect(()=>{if(!admin)return;return onSnapshot(collection(db,"businessApplications"),s=>{setRows(s.docs.map(d=>({id:d.id,...d.data()} as Row)));setError("");},e=>{console.error(e);setError("सदस्यता रिकॉर्ड नहीं पढ़े जा सके। Firebase Rules जाँचें।");});},[admin]);
  const approved = useMemo(()=>rows.filter(r=>r.status==="approved").map(r=>({...r,expired:ms(r.expiresAt)!==null&&ms(r.expiresAt)!<=Date.now()})),[rows]);
  const shown = approved.filter(r=>filter==="all"||(filter==="active"&&!r.expired)||(filter==="expired"&&r.expired)).sort((a,b)=>(ms(a.expiresAt)||0)-(ms(b.expiresAt)||0));
  if(!ready)return <main className="register-page"><div className="register-card">लोड हो रहा है…</div></main>;
  if(!user)return <main className="register-page"><div className="register-card"><h1>Admin Login</h1><button className="register-submit" onClick={()=>signInWithPopup(auth,googleProvider)}><LogIn size={17}/> Google Login</button></div></main>;
  if(!admin)return <main className="register-page"><div className="register-card"><h1>Access नहीं मिला</h1><p>{user.email}</p><button className="register-submit" onClick={()=>signOut(auth)}>Logout</button></div></main>;
  return <main className="register-page"><div className="register-wrap">
    <a className="register-back" href="/admin"><ArrowLeft size={17}/> Admin Dashboard</a>
    <section className="register-card">
      <div className="register-heading"><span className="register-icon"><CalendarClock size={25}/></span><div><span className="section-kicker">ZARA SMART SUPER ADMIN</span><h1>Subscription & Expired</h1><p>मंज़ूर आवेदनों की सदस्यता अवधि और समाप्ति देखें। यह पेज अभी रिकॉर्ड देखने के लिए है; रिन्यूअल/भुगतान बदलाव यहाँ से नहीं होते।</p></div></div>
      <div className="register-account">लॉगिन: {user.email}<button className="admin-logout" onClick={()=>signOut(auth)}><LogOut size={15}/> Logout</button></div>
      <div className="admin-registration-summary"><span>कुल मंज़ूर <b>{approved.length}</b></span><span>चालू <b>{approved.filter(r=>!r.expired).length}</b></span><span>समाप्त <b>{approved.filter(r=>r.expired).length}</b></span></div>
      <div className="business-filter-bar"><select value={filter} onChange={e=>setFilter(e.target.value)} aria-label="सदस्यता फ़िल्टर"><option value="all">सभी सदस्यताएँ</option><option value="active">चालू</option><option value="expired">समाप्त</option></select></div>
      {error&&<div className="register-notice">{error}</div>}
      {!error&&shown.length===0&&<div className="admin-empty">इस फ़िल्टर में कोई सदस्यता नहीं मिली।</div>}
      <div className="admin-app-list">{shown.map(r=><article className="admin-app-card" key={r.id}>
        <div className="admin-app-head"><div><strong>{r.businessName||"बिज़नेस"}</strong><small>{r.ownerName||"मालिक का नाम नहीं"} · {r.ownerEmail||""}</small></div><span className={"admin-app-status "+(r.expired?"rejected":"approved")}>{r.expired?"समाप्त":"चालू"}</span></div>
        <div className="admin-app-details"><p><b>मोबाइल:</b> {r.mobile||"—"}</p><p><b>अवधि:</b> {r.subscriptionDays ? r.subscriptionDays+" दिन" : "—"}</p><p><b>मंज़ूरी तारीख:</b> {date(r.approvedAt)}</p><p><b>समाप्ति तारीख:</b> {date(r.expiresAt)}</p><p className="admin-app-id">Application ID: {r.id}</p></div>
      </article>)}</div>
    </section>
  </div></main>;
}
