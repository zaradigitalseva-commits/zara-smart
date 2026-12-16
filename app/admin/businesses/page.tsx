"use client";

import { useEffect, useMemo, useState } from "react";
import { onAuthStateChanged, signInWithPopup, signOut, User } from "firebase/auth";
import { collection, onSnapshot } from "firebase/firestore";
import { auth, db, googleProvider } from "@/lib/firebase";
import { ArrowLeft, Building2, Clock3, LogIn, LogOut, Search, ShieldCheck } from "lucide-react";

const ADMINS = ["zaradigitalseva@gmail.com", "ngogrant454@gmail.com"];
type Application = {
  id: string; businessName?: string; ownerName?: string; mobile?: string; address?: string;
  category?: string; ownerEmail?: string; status?: string; createdAt?: any; expiresAt?: any;
};

function millis(value: any): number | null {
  if (!value) return null;
  if (typeof value.toMillis === "function") return value.toMillis();
  if (typeof value.seconds === "number") return value.seconds * 1000;
  const parsed = new Date(value).getTime();
  return Number.isFinite(parsed) ? parsed : null;
}
function dateLabel(value: any) {
  const time = millis(value);
  return time === null ? "उपलब्ध नहीं" : new Date(time).toLocaleString("hi-IN");
}
function statusLabel(item: Application) {
  if (item.status === "approved" && millis(item.expiresAt) !== null && millis(item.expiresAt)! <= Date.now()) return "समाप्त";
  if (item.status === "pending") return "Pending";
  if (item.status === "approved") return "मंज़ूर";
  if (item.status === "rejected") return "Reject";
  return item.status || "अज्ञात";
}

export default function AdminBusinessesPage() {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [items, setItems] = useState<Application[]>([]);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const admin = !!user?.email && ADMINS.includes(user.email.toLowerCase());

  useEffect(() => onAuthStateChanged(auth, current => { setUser(current); setReady(true); }), []);
  useEffect(() => {
    if (!admin) return;
    return onSnapshot(collection(db, "businessApplications"), snapshot => {
      setItems(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Application)));
      setError("");
    }, err => {
      console.error(err);
      setError("रिकॉर्ड लोड नहीं हुए। Firebase Rules प्रकाशित हैं या नहीं जाँचें।");
    });
  }, [admin]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return items.filter(item => {
      const status = statusLabel(item);
      const matchesFilter = filter === "all" ||
        (filter === "pending" && status === "Pending") ||
        (filter === "approved" && status === "मंज़ूर") ||
        (filter === "rejected" && status === "Reject") ||
        (filter === "expired" && status === "समाप्त");
      const haystack = [item.businessName, item.ownerName, item.mobile, item.address, item.category, item.ownerEmail, item.id].join(" ").toLowerCase();
      return matchesFilter && (!term || haystack.includes(term));
    }).sort((a, b) => (millis(b.createdAt) || 0) - (millis(a.createdAt) || 0));
  }, [items, filter, search]);

  if (!ready) return <main className="register-page"><div className="register-card">लोड हो रहा है…</div></main>;
  if (!user) return <main className="register-page"><div className="register-card"><h1>Admin Login</h1><button className="register-submit" onClick={() => signInWithPopup(auth, googleProvider)}><LogIn size={17}/> Google Login</button></div></main>;
  if (!admin) return <main className="register-page"><div className="register-card"><h1>Access नहीं मिला</h1><p>{user.email}</p><button className="register-submit" onClick={() => signOut(auth)}>Logout</button></div></main>;

  const counts = {
    all: items.length,
    pending: items.filter(x => x.status === "pending").length,
    approved: items.filter(x => x.status === "approved" && !(millis(x.expiresAt) !== null && millis(x.expiresAt)! <= Date.now())).length,
    rejected: items.filter(x => x.status === "rejected").length,
    expired: items.filter(x => x.status === "approved" && millis(x.expiresAt) !== null && millis(x.expiresAt)! <= Date.now()).length
  };

  return <main className="register-page"><div className="register-wrap">
    <a className="register-back" href="/admin"><ArrowLeft size={17}/> Admin Dashboard</a>
    <section className="register-card">
      <div className="register-heading"><span className="register-icon"><Building2 size={25}/></span><div><span className="section-kicker">ZARA SMART SUPER ADMIN</span><h1>सभी बिज़नेस रिकॉर्ड</h1><p>यहाँ सभी रजिस्ट्रेशन आवेदन दिखते हैं। मंज़ूरी के बाद LIVE प्रोफाइल बनती है। सदस्यता समाप्त होने पर सार्वजनिक लिस्टिंग अपने-आप छिप जाती है।</p></div></div>
      <div className="register-account">लॉगिन: {user.email}<button className="admin-logout" onClick={() => signOut(auth)}><LogOut size={15}/> Logout</button></div>
      <div className="admin-registration-summary"><span>कुल <b>{counts.all}</b></span><span>Pending <b>{counts.pending}</b></span><span>मंज़ूर <b>{counts.approved}</b></span><span>Reject <b>{counts.rejected}</b></span><span>समाप्त <b>{counts.expired}</b></span></div>
      <div className="business-filter-bar">
        <label className="business-search"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="नाम, मोबाइल, ईमेल या पता खोजें"/></label>
        <select value={filter} onChange={e => setFilter(e.target.value)} aria-label="स्थिति चुनें">
          <option value="all">सभी रिकॉर्ड</option><option value="pending">Pending</option><option value="approved">मंज़ूर</option><option value="rejected">Reject</option><option value="expired">समाप्त</option>
        </select>
      </div>
      {error && <div className="register-notice">{error}</div>}
      {!error && filtered.length === 0 && <div className="admin-empty">इस खोज या फ़िल्टर में कोई रिकॉर्ड नहीं मिला।</div>}
      <div className="admin-app-list">{filtered.map(item => {
        const label = statusLabel(item);
        return <article className="admin-app-card" key={item.id}>
          <div className="admin-app-head"><div><strong>{item.businessName || "बिज़नेस"}</strong><small>{item.category || "कैटेगरी नहीं"} · {label}</small></div><span className={"admin-app-status " + (item.status || "")}>{label}</span></div>
          <div className="admin-app-details">
            <p><b>मालिक:</b> {item.ownerName || "—"}</p><p><b>मोबाइल:</b> {item.mobile ? <a href={"tel:" + item.mobile}>{item.mobile}</a> : "—"}</p>
            <p><b>ईमेल:</b> {item.ownerEmail || "—"}</p><p><b>पता:</b> {item.address || "—"}</p>
            <p><b>आवेदन तारीख:</b> {dateLabel(item.createdAt)}</p><p><b>सदस्यता समाप्ति:</b> {dateLabel(item.expiresAt)}</p>
            <p className="admin-app-id">Application ID: {item.id}</p>
          </div>
          {item.status === "approved" && <p className="admin-app-expiry"><Clock3 size={15}/> सदस्यता की स्थिति: {label}</p>}
        </article>;
      })}</div>
    </section>
  </div></main>;
}
