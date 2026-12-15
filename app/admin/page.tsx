"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged, signInWithPopup, signOut, User } from "firebase/auth";
import { collection, onSnapshot } from "firebase/firestore";
import {
  Activity, Ambulance, Bell, Building2, CalendarClock, ChartNoAxesCombined,
  ClipboardList, FileText, Globe, Image, LayoutDashboard, LogIn, LogOut,
  MessageSquareWarning, Receipt, Settings, ShieldCheck, Store, Tags, Wallet
} from "lucide-react";
import { auth, db, googleProvider } from "@/lib/firebase";

const ADMIN_EMAILS = ["zaradigitalseva@gmail.com", "ngogrant454@gmail.com"];

const modules = [
  { title: "नई रजिस्ट्रेशन", description: "नए बिज़नेस आवेदन और मंज़ूरी", icon: ClipboardList, href: "/admin/registrations", status: "उपलब्ध" },
  { title: "सभी बिज़नेस", description: "मालिकों और बिज़नेस की पूरी सूची", icon: Store, href: "#businesses", status: "अगला चरण" },
  { title: "LIVE वेबसाइट", description: "स्वीकृत मिनी वेबसाइट का नियंत्रण", icon: Globe, href: "#live", status: "अगला चरण" },
  { title: "कैटेगरी", description: "कैटेगरी जोड़ें, बदलें और बंद करें", icon: Tags, href: "/admin/categories", status: "उपलब्ध" },
  { title: "Payment Management", description: "भुगतान की जाँच और रिकॉर्ड", icon: Wallet, href: "#payments", status: "अगला चरण" },
  { title: "Subscription & Expired", description: "अवधि, रिन्यूअल और एक्सपायरी", icon: CalendarClock, href: "#subscriptions", status: "अगला चरण" },
  { title: "Photo Requests", description: "अतिरिक्त फोटो की अनुमति", icon: Image, href: "#photos", status: "अगला चरण" },
  { title: "Customer Bills", description: "बिल और ग्राहक खरीद रिकॉर्ड", icon: Receipt, href: "#bills", status: "अगला चरण" },
  { title: "Ambulance Management", description: "एम्बुलेंस और ड्राइवर प्रबंधन", icon: Ambulance, href: "#ambulance", status: "अगला चरण" },
  { title: "Complaints", description: "ग्राहकों की शिकायतें", icon: MessageSquareWarning, href: "#complaints", status: "अगला चरण" },
  { title: "Notifications", description: "मालिकों और ग्राहकों को सूचना", icon: Bell, href: "#notifications", status: "अगला चरण" },
  { title: "Reports", description: "रजिस्ट्रेशन और भुगतान रिपोर्ट", icon: ChartNoAxesCombined, href: "#reports", status: "अगला चरण" },
  { title: "Admin Activity Log", description: "किस Admin ने क्या बदलाव किया", icon: Activity, href: "#activity", status: "अगला चरण" },
  { title: "Admin Settings", description: "Super Admin और सुरक्षा", icon: Settings, href: "#settings", status: "अगला चरण" }
];

export default function AdminDashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [categoryCount, setCategoryCount] = useState<number | null>(null);
  const [categoryError, setCategoryError] = useState("");

  const isAdmin = !!user?.email && ADMIN_EMAILS.includes(user.email.toLowerCase());

  useEffect(() => onAuthStateChanged(auth, current => {
    setUser(current);
    setAuthReady(true);
  }), []);

  useEffect(() => {
    if (!isAdmin) return;
    return onSnapshot(collection(db, "categories"), snapshot => {
      setCategoryCount(snapshot.size);
      setCategoryError("");
    }, () => {
      setCategoryCount(null);
      setCategoryError("कैटेगरी डेटा नहीं पढ़ा जा सका। Firebase Rules और सही प्रोजेक्ट जाँचें।");
    });
  }, [isAdmin]);

  if (!authReady) return <main className="admin-shell"><div className="admin-loading">Admin Dashboard लोड हो रहा है…</div></main>;
  if (!user) return <main className="admin-shell"><section className="admin-login-card"><ShieldCheck size={42}/><h1>ZARA SMART SUPER ADMIN</h1><p>Admin Dashboard खोलने के लिए अधिकृत Google अकाउंट से लॉगिन करें।</p><button onClick={() => signInWithPopup(auth, googleProvider)}><LogIn size={17}/> Google से लॉगिन करें</button><a href="/">होम पर वापस जाएँ</a></section></main>;
  if (!isAdmin) return <main className="admin-shell"><section className="admin-login-card"><ShieldCheck size={42}/><h1>Access नहीं मिला</h1><p>{user.email} को Super Admin की अनुमति नहीं है।</p><button onClick={() => signOut(auth)}><LogOut size={17}/> Logout</button></section></main>;

  const stats = [
    { label: "कुल रजिस्ट्रेशन", value: "—", note: "डेटा मॉड्यूल बनना बाकी", icon: Building2 },
    { label: "नए आवेदन", value: "—", note: "डेटा मॉड्यूल बनना बाकी", icon: ClipboardList },
    { label: "LIVE वेबसाइट", value: "—", note: "डेटा मॉड्यूल बनना बाकी", icon: Globe },
    { label: "Expired अकाउंट", value: "—", note: "डेटा मॉड्यूल बनना बाकी", icon: CalendarClock },
    { label: "कुल कैटेगरी", value: categoryCount === null ? "—" : String(categoryCount), note: categoryError || "Firestore से लाइव गिनती", icon: Tags },
    { label: "शिकायतें", value: "—", note: "डेटा मॉड्यूल बनना बाकी", icon: MessageSquareWarning }
  ];

  return <main className="admin-shell">
    <div className="admin-dashboard-wrap">
      <header className="admin-top">
        <a className="admin-brand" href="/"><span><ShieldCheck size={23}/></span><div><strong>ZARA SMART</strong><small>SUPER ADMIN PANEL</small></div></a>
        <div className="admin-user"><span>{user.email}</span><button onClick={() => signOut(auth)}><LogOut size={16}/> Logout</button></div>
      </header>
      <section className="admin-welcome">
        <div><span className="admin-kicker">CONTROL CENTER</span><h1>Super Admin Dashboard</h1><p>अपने ZARA SMART प्लेटफॉर्म के सभी काम एक जगह से नियंत्रित करें।</p></div>
        <a href="/" className="admin-home-link">होम पर वापस जाएँ</a>
      </section>
      <section className="admin-stats-grid">
        {stats.map(({label,value,note,icon:Icon}) => <article className="admin-stat" key={label}><span className="admin-stat-icon"><Icon size={20}/></span><small>{label}</small><strong>{value}</strong><p>{note}</p></article>)}
      </section>
      <section className="admin-modules-section">
        <div className="admin-section-title"><div><span className="admin-kicker">MANAGEMENT</span><h2>Admin मेन्यू</h2></div><span>14 मॉड्यूल</span></div>
        <div className="admin-modules-grid">
          {modules.map(({title,description,icon:Icon,href,status}) => <a className="admin-module-card" href={href} key={title}><span className="admin-module-icon"><Icon size={21}/></span><span className="admin-module-copy"><strong>{title}</strong><small>{description}</small></span><span className={status === "उपलब्ध" ? "admin-status-ready" : "admin-status-pending"}>{status}</span></a>)}
        </div>
      </section>
      <section className="admin-notice-panel"><ShieldCheck size={20}/><div><strong>डेटा सुरक्षा</strong><p>अभी Firestore में केवल कैटेगरी मॉड्यूल के नियम तैयार हैं। बाकी मॉड्यूल को अलग-अलग सुरक्षित नियम और वास्तविक डेटा कनेक्शन मिलने के बाद ही चालू किया जाएगा। कोई नकली आँकड़ा या नकली भुगतान नहीं दिखाया जा रहा है।</p></div></section>
      <footer className="admin-footer">ZARA SMART · हर सुविधा, एक ही जगह!</footer>
    </div>
  </main>;
}
