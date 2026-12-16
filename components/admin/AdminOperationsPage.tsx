"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { onAuthStateChanged, signInWithPopup, signOut, User } from "firebase/auth";
import { addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query, serverTimestamp, updateDoc } from "firebase/firestore";
import { ArrowLeft, Check, Clock3, LogIn, LogOut, Plus, Save, ShieldCheck, Trash2 } from "lucide-react";
import { auth, db, googleProvider } from "@/lib/firebase";

const ADMINS = ["zaradigitalseva@gmail.com", "ngogrant454@gmail.com"];
type Field = { key: string; label: string; required?: boolean; type?: "text" | "number" | "textarea" | "url" };
type Props = { title: string; description: string; collectionName: string; fields: Field[]; statuses: string[]; createLabel: string; notice?: string };

export default function AdminOperationsPage({ title, description, collectionName, fields, statuses, createLabel, notice }: Props) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [rows, setRows] = useState<Record<string, any>[]>([]);
  const [values, setValues] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState("all");
  const admin = !!user?.email && ADMINS.includes(user.email.toLowerCase());

  useEffect(() => onAuthStateChanged(auth, value => { setUser(value); setReady(true); }), []);
  useEffect(() => {
    if (!admin) return;
    return onSnapshot(query(collection(db, collectionName), orderBy("createdAt", "desc")), snap => {
      setRows(snap.docs.map(item => ({ id: item.id, ...item.data() })));
      setError("");
    }, err => {
      console.error(err);
      setError("डेटा पढ़ने की अनुमति नहीं मिली। Firebase Firestore Rules प्रकाशित हैं या नहीं जाँचें।");
    });
  }, [admin, collectionName]);

  const logActivity = async (action: string, target: string) => {
    if (!user) return;
    try {
      await addDoc(collection(db, "adminActivityLogs"), {
        adminEmail: user.email || "", adminUid: user.uid, action, target,
        module: collectionName, createdAt: serverTimestamp()
      });
    } catch (err) {
      console.error("Activity log write failed", err);
    }
  };

  const createRecord = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true); setError(""); setMessage("");
    try {
      const payload: Record<string, any> = {};
      for (const field of fields) {
        const value = (values[field.key] || "").trim();
        if (field.required && !value) throw new Error(field.label + " भरना ज़रूरी है।");
        if (value) payload[field.key] = field.type === "number" ? Number(value) : value;
      }
      payload.status = statuses[0] || "new";
      payload.createdAt = serverTimestamp();
      payload.createdBy = user?.uid || "";
      payload.updatedAt = serverTimestamp();
      const ref = await addDoc(collection(db, collectionName), payload);
      await logActivity("रिकॉर्ड बनाया", ref.id);
      setValues({}); setShowForm(false); setMessage("रिकॉर्ड सेव हो गया।");
    } catch (err: any) {
      setError(err?.message || "रिकॉर्ड सेव नहीं हुआ। Firebase Rules जाँचें।");
    } finally { setBusy(false); }
  };

  const changeStatus = async (row: Record<string, any>, status: string) => {
    if (row.status === status) return;
    setBusy(true); setError(""); setMessage("");
    try {
      await updateDoc(doc(db, collectionName, row.id), { status, updatedAt: serverTimestamp(), updatedBy: user?.uid || "" });
      await logActivity("स्थिति बदली: " + status, row.id);
      setMessage("स्थिति अपडेट हो गई।");
    } catch (err) {
      console.error(err);
      setError("स्थिति अपडेट नहीं हुई। Firestore Rules जाँचें।");
    } finally { setBusy(false); }
  };

  const removeRecord = async (row: Record<string, any>) => {
    if (!window.confirm("यह रिकॉर्ड स्थायी रूप से हटाएँ?")) return;
    setBusy(true); setError("");
    try {
      await deleteDoc(doc(db, collectionName, row.id));
      await logActivity("रिकॉर्ड हटाया", row.id);
      setMessage("रिकॉर्ड हटा दिया गया।");
    } catch (err) {
      console.error(err);
      setError("रिकॉर्ड हटाया नहीं जा सका।");
    } finally { setBusy(false); }
  };

  const filtered = useMemo(() => rows.filter(row => filter === "all" || row.status === filter), [rows, filter]);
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
      {notice && <p className="register-notice">{notice}</p>}
      <div className="admin-operation-toolbar"><span>कुल रिकॉर्ड <b>{rows.length}</b></span><select value={filter} onChange={e => setFilter(e.target.value)} aria-label="रिकॉर्ड फ़िल्टर"><option value="all">सभी स्थिति</option>{statuses.map(status => <option value={status} key={status}>{status}</option>)}</select><button className="admin-operation-add" onClick={() => setShowForm(v => !v)}><Plus size={16}/>{showForm ? "फॉर्म बंद करें" : createLabel}</button></div>
      {showForm && <form className="admin-operation-form" onSubmit={createRecord}><h2>{createLabel}</h2><div className="register-fields">{fields.map(field => <label className={field.type === "textarea" ? "register-full" : ""} key={field.key}>{field.label}{field.type === "textarea" ? <textarea rows={3} required={field.required} value={values[field.key] || ""} onChange={e => setValues(v => ({...v,[field.key]:e.target.value}))}/> : <input type={field.type === "number" ? "number" : field.type === "url" ? "url" : "text"} required={field.required} value={values[field.key] || ""} onChange={e => setValues(v => ({...v,[field.key]:e.target.value}))}/>}</label>)}</div><button className="register-submit" disabled={busy}><Save size={16}/>{busy ? "सेव हो रहा है…" : "रिकॉर्ड सेव करें"}</button></form>}
      {error && <div className="register-notice" role="alert">{error}</div>}{message && <div className="admin-operation-success" role="status">{message}</div>}
      {filtered.length === 0 && <div className="admin-empty">इस सूची में अभी कोई रिकॉर्ड नहीं है। नया रिकॉर्ड जोड़ने के लिए ऊपर बटन दबाएँ।</div>}
      <div className="admin-app-list">{filtered.map(row => <article className="admin-app-card" key={row.id}>
        <div className="admin-app-head"><div><strong>{pretty(row.title || row.name || row.businessName || row.customerName || row.subject || row.vehicleNumber || row.id)}</strong><small>{pretty(row.status || "नया रिकॉर्ड")}</small></div><span className="admin-app-status">{pretty(row.status || "—")}</span></div>
        <div className="admin-app-details">{fields.filter(field => row[field.key] !== undefined).map(field => <p key={field.key}><b>{field.label}:</b> {pretty(row[field.key])}</p>)}<p><b>बनाया:</b> {pretty(row.createdAt)}</p><p className="admin-app-id">Record ID: {row.id}</p></div>
        <div className="admin-operation-row"><label>स्थिति<select value={row.status || statuses[0]} disabled={busy} onChange={e => changeStatus(row,e.target.value)}>{statuses.map(status => <option value={status} key={status}>{status}</option>)}</select></label><button className="admin-operation-delete" disabled={busy} onClick={() => removeRecord(row)}><Trash2 size={15}/> हटाएँ</button></div>
      </article>)}</div>
    </section>
  </div></main>;
}
