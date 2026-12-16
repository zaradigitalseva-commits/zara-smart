"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged, signInWithPopup, signOut, User } from "firebase/auth";
import { collection, onSnapshot } from "firebase/firestore";
import { ArrowLeft, LogIn, LogOut, ShieldCheck } from "lucide-react";
import { auth, db, googleProvider } from "@/lib/firebase";

const ADMINS = ["zaradigitalseva@gmail.com", "ngogrant454@gmail.com"];
type Props = { title: string; description: string; collectionName: string; fields: string[] };

export default function AdminCollectionPage({ title, description, collectionName, fields }: Props) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [rows, setRows] = useState<Record<string, any>[]>([]);
  const [error, setError] = useState("");
  const admin = !!user?.email && ADMINS.includes(user.email.toLowerCase());

  useEffect(() => onAuthStateChanged(auth, value => { setUser(value); setReady(true); }), []);
  useEffect(() => {
    if (!admin) return;
    return onSnapshot(collection(db, collectionName), snap => {
      setRows(snap.docs.map(item => ({ id: item.id, ...item.data() })));
      setError("");
    }, err => {
      console.error(err);
      setError("डेटा नहीं पढ़ा जा सका। Firestore Rules प्रकाशित हैं या नहीं जाँचें।");
    });
  }, [admin, collectionName]);

  const pretty = (value: any) => {
    if (value == null || value === "") return "—";
    if (typeof value?.toDate === "function") return value.toDate().toLocaleString("hi-IN");
    if (typeof value === "object") return JSON.stringify(value);
    return String(value);
  };

  if (!ready) return <main className="register-page"><div className="register-card">लोड हो रहा है…</div></main>;
  if (!user || !admin) return <main className="register-page"><section className="register-card"><ShieldCheck size={30}/><h1>Super Admin Login</h1>{user ? <><p>Access नहीं मिला: {user.email}</p><button className="register-submit" onClick={() => signOut(auth)}><LogOut size={17}/> Logout</button></> : <button className="register-submit" onClick={() => signInWithPopup(auth, googleProvider)}><LogIn size={17}/> Google Login</button>}</section></main>;

  return <main className="register-page"><div className="register-wrap">
    <a className="register-back" href="/admin"><ArrowLeft size={17}/> Admin Dashboard</a>
    <section className="register-card">
      <div className="register-heading"><span className="register-icon"><ShieldCheck size={25}/></span><div><span className="section-kicker">ZARA SMART SUPER ADMIN</span><h1>{title}</h1><p>{description}</p></div></div>
      <div className="register-account">{user.email}<button className="admin-logout" onClick={() => signOut(auth)}><LogOut size={15}/> Logout</button></div>
      <div className="admin-registration-summary"><span>कुल रिकॉर्ड <b>{rows.length}</b></span><span>डेटा स्रोत <b>Firestore</b></span></div>
      {error && <div className="register-notice">{error}</div>}
      {!error && rows.length === 0 && <div className="admin-empty">अभी इस मॉड्यूल में कोई रिकॉर्ड उपलब्ध नहीं है। नया डेटा आने पर यहाँ दिखाई देगा।</div>}
      {rows.map(row => <article className="admin-app-card" key={row.id}>
        <div className="admin-app-head"><div><strong>{pretty(row.title || row.name || row.businessName || row.customerName || row.id)}</strong><small>{pretty(row.status || row.type || row.category || collectionName)}</small></div><span className="admin-app-status">{pretty(row.status || "रिकॉर्ड")}</span></div>
        <div className="admin-app-details">{fields.filter(field => row[field] !== undefined).map(field => <p key={field}><b>{field}:</b> {pretty(row[field])}</p>)}<p className="admin-app-id">Record ID: {row.id}</p></div>
      </article>)}
      <p className="register-notice">यह पेज मौजूदा Firestore रिकॉर्ड पढ़ता है। इस मॉड्यूल के लिए अलग डेटा/कार्रवाई अभी सेट नहीं की गई है; इसलिए कोई नकली रिकॉर्ड या बटन नहीं दिखाया जाता।</p>
    </section>
  </div></main>;
}
