"use client";

import { useEffect, useState, FormEvent } from "react";
import { onAuthStateChanged, signInWithPopup, signOut, User } from "firebase/auth";
import { addDoc, collection, deleteDoc, doc, onSnapshot, query, serverTimestamp, updateDoc } from "firebase/firestore";
import { auth, db, googleProvider } from "@/lib/firebase";
import { ArrowLeft, Plus, ShieldCheck, Trash2, Power, LogIn, LogOut } from "lucide-react";

const ADMIN_EMAILS = ["zaradigitalseva@gmail.com", "ngogrant454@gmail.com"];
const STARTER_CATEGORIES = ["दुकानें", "होटल और रेस्टोरेंट", "स्थानीय सेवाएँ", "अस्पताल और डॉक्टर", "एम्बुलेंस", "मेडिकल", "प्रॉपर्टी", "वाहन सेवाएँ", "शिक्षा और किताबें", "खरीदारी", "खाना और कैटरिंग", "स्वास्थ्य सेवाएँ", "अन्य"];

type Category = { id: string; name: string; active: boolean };

export default function AdminCategoriesPage() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const isAdmin = !!user?.email && ADMIN_EMAILS.includes(user.email.toLowerCase());

  useEffect(() => onAuthStateChanged(auth, u => { setUser(u); setAuthReady(true); }), []);
  useEffect(() => {
    if (!isAdmin) return;
    return onSnapshot(query(collection(db, "categories")), snap => {
      setCategories(snap.docs.map(d => ({ id: d.id, name: String(d.data().name || ""), active: d.data().active === true })).sort((a,b) => a.name.localeCompare(b.name, "hi")));
    }, () => setMessage("कैटेगरी डेटा नहीं पढ़ा जा सका। Firebase Rules जाँचें।"));
  }, [isAdmin]);

  const addCategory = async (e: FormEvent) => {
    e.preventDefault();
    const clean = name.trim();
    if (!clean) return;
    if (categories.some(c => c.name.toLocaleLowerCase() === clean.toLocaleLowerCase())) {
      setMessage("यह कैटेगरी पहले से मौजूद है।"); return;
    }
    setBusy(true); setMessage("");
    try {
      await addDoc(collection(db, "categories"), { name: clean, active: true, createdAt: serverTimestamp(), createdBy: user?.uid });
      setName(""); setMessage("नई कैटेगरी जोड़ दी गई।");
    } catch { setMessage("कैटेगरी सेव नहीं हुई। Admin ईमेल और Firebase Rules जाँचें।"); }
    finally { setBusy(false); }
  };

  const toggle = async (c: Category) => {
    try { await updateDoc(doc(db, "categories", c.id), { active: !c.active, updatedAt: serverTimestamp() }); setMessage("कैटेगरी की स्थिति अपडेट हो गई।"); }
    catch { setMessage("स्थिति अपडेट नहीं हुई।"); }
  };

  const rename = async (c: Category) => {
    const next = window.prompt("कैटेगरी का नया नाम लिखें:", c.name)?.trim();
    if (!next || next === c.name) return;
    if (categories.some(x => x.id !== c.id && x.name.toLocaleLowerCase() === next.toLocaleLowerCase())) { setMessage("इस नाम की कैटेगरी पहले से है।"); return; }
    try { await updateDoc(doc(db, "categories", c.id), { name: next, updatedAt: serverTimestamp() }); setMessage("कैटेगरी का नाम बदल गया।"); }
    catch { setMessage("नाम नहीं बदला जा सका।"); }
  };

  const remove = async (c: Category) => {
    if (!window.confirm(`“${c.name}” कैटेगरी हटाएँ? पुराने बिज़नेस रिकॉर्ड नहीं हटेंगे।`)) return;
    try { await deleteDoc(doc(db, "categories", c.id)); setMessage("कैटेगरी हटा दी गई।"); }
    catch { setMessage("कैटेगरी हटाई नहीं जा सकी।"); }
  };

  const seedDefaults = async () => {
    if (categories.length || !window.confirm("डिफ़ॉल्ट कैटेगरी सूची जोड़ें?")) return;
    setBusy(true);
    try {
      for (const item of STARTER_CATEGORIES) await addDoc(collection(db, "categories"), { name: item, active: true, createdAt: serverTimestamp(), createdBy: user?.uid });
      setMessage("सभी शुरुआती कैटेगरी जोड़ दी गईं।");
    } catch { setMessage("सूची पूरी तरह सेव नहीं हुई। दोबारा जाँचें।"); }
    finally { setBusy(false); }
  };

  if (!authReady) return <main className="register-page"><div className="register-card">लोड हो रहा है…</div></main>;
  if (!user) return <main className="register-page"><div className="register-card"><h1>Admin Login</h1><p>कैटेगरी मैनेज करने के लिए Admin Google Account से लॉगिन करें।</p><button className="register-submit" onClick={() => signInWithPopup(auth, googleProvider)}><LogIn size={17}/> Google Login</button><a className="register-back" href="/">होम पर वापस जाएँ</a></div></main>;
  if (!isAdmin) return <main className="register-page"><div className="register-card"><h1>Access नहीं मिला</h1><p>यह पेज केवल अधिकृत Super Admin के लिए है। लॉगिन ईमेल: {user.email}</p><button className="register-submit" onClick={() => signOut(auth)}>Logout</button></div></main>;

  return <main className="register-page"><div className="register-wrap">
    <a className="register-back" href="/"><ArrowLeft size={17}/> होम पर वापस जाएँ</a>
    <section className="register-card">
      <div className="register-heading"><span className="register-icon"><ShieldCheck size={25}/></span><div><span className="section-kicker">ZARA SMART SUPER ADMIN</span><h1>कैटेगरी मैनेज करें</h1><p>नई कैटेगरी जोड़ें और रजिस्ट्रेशन फॉर्म में दिखने वाली सूची नियंत्रित करें।</p></div></div>
      <div className="register-account">लॉगिन: {user.email} <button className="admin-logout" onClick={() => signOut(auth)}><LogOut size={15}/> Logout</button></div>
      <form onSubmit={addCategory} className="admin-category-form"><label>नई कैटेगरी का नाम<input value={name} onChange={e=>setName(e.target.value)} placeholder="जैसे: ब्यूटी पार्लर" maxLength={60} required/></label><button className="register-submit" disabled={busy}><Plus size={17}/> कैटेगरी जोड़ें</button></form>
      <div className="admin-category-list"><h2>कैटेगरी सूची ({categories.length})</h2>
        {categories.length === 0 ? <div className="admin-empty"><p>अभी Firestore में कोई कैटेगरी सेव नहीं है।</p><button className="register-submit" disabled={busy} onClick={seedDefaults}>शुरुआती कैटेगरी जोड़ें</button></div> : categories.map(c=><div className="admin-category-row" key={c.id}><div><strong>{c.name}</strong><small>{c.active ? "रजिस्ट्रेशन फॉर्म में दिखाई देगी" : "बंद — फॉर्म में नहीं दिखेगी"}</small></div><div className="admin-category-actions"><button onClick={()=>rename(c)}>नाम बदलें</button><button onClick={()=>toggle(c)}><Power size={15}/>{c.active ? "बंद करें" : "चालू करें"}</button><button className="danger" onClick={()=>remove(c)} aria-label="कैटेगरी हटाएँ"><Trash2 size={16}/></button></div></div>)}
      </div>
      {message && <p className="register-notice" role="status">{message}</p>}
      <p className="register-foot">कैटेगरी में बदलाव Firestore में सेव होंगे और रजिस्ट्रेशन फॉर्म की सक्रिय सूची अपने-आप अपडेट होगी।</p>
    </section>
  </div></main>;
}
