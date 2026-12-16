"use client";

import { useEffect, useMemo, useState } from "react";
import { onAuthStateChanged, signInWithPopup, signOut, User } from "firebase/auth";
import { collection, onSnapshot } from "firebase/firestore";
import {
  Activity, Ambulance, Bell, Building2, CalendarClock, ChartNoAxesCombined,
  ClipboardList, Globe, Image, LogIn, LogOut, MessageSquareWarning,
  Receipt, Settings, ShieldCheck, Store, Tags
} from "lucide-react";
import { auth, db, googleProvider } from "@/lib/firebase";

const ADMIN_EMAILS = ["zaradigitalseva@gmail.com", "ngogrant454@gmail.com"];
type Application = { status?: string; expiresAt?: any };
type Category = { active?: boolean };

const modules = [
  { title: "नई रजिस्ट्रेशन", description: "नए बिज़नेस आवेदन और मंज़ूरी", icon: ClipboardList, href: "/admin/registrations", status: "उपलब्ध" },
  { title: "सभी बिज़नेस", description: "सभी आवेदन, मालिक और सदस्यता स्थिति", icon: Store, href: "/admin/businesses", status: "उपलब्ध" },
  { title: "LIVE वेबसाइट", description: "स्वीकृत मिनी वेबसाइट का नियंत्रण", icon: Globe, href: "/admin/live", status: "उपलब्ध" },
  { title: "कैटेगरी", description: "कैटेगरी जोड़ें, बदलें और बंद करें", icon: Tags, href: "/admin/categories", status: "उपलब्ध" },
  { title: "Subscription & Expired", description: "मंज़ूर सदस्यताओं की अवधि और एक्सपायरी", icon: CalendarClock, href: "/admin/subscriptions", status: "उपलब्ध" },
  { title: "Photo Requests", description: "अतिरिक्त फोटो की अनुमति", icon: Image, href: "/admin/photos", status: "उपलब्ध" },
  { title: "Customer Bills", description: "बिल और ग्राहक खरीद रिकॉर्ड", icon: Receipt, href: "/admin/bills", status: "उपलब्ध" },
  { title: "Ambulance Management", description: "एम्बुलेंस और ड्राइवर प्रबंधन", icon: Ambulance, href: "/admin/ambulance", status: "उपलब्ध" },
  { title: "Complaints", description: "ग्राहकों की शिकायतें", icon: MessageSquareWarning, href: "/admin/complaints", status: "उपलब्ध" },
  { title: "Notifications", description: "मालिकों और ग्राहकों को सूचना", icon: Bell, href: "/admin/notifications", status: "उपलब्ध" },
  { title: "Reports", description: "रजिस्ट्रेशन और सदस्यता रिपोर्ट", icon: ChartNoAxesCombined, href: "/admin/reports", status: "उपलब्ध" },
  { title: "Admin Activity Log", description: "किस Admin ने क्या बदलाव किया", icon: Activity, href: "/admin/activity", status: "उपलब्ध" },
  { title: "Admin Settings", description: "Super Admin और सुरक्षा", icon: Settings, href: "/admin/settings", status: "उपलब्ध" }
];

function timestampMillis(value: any): number | null {
  if (!value) return null;
  if (typeof value.toMillis === "function") return value.toMillis();
  if (typeof value.seconds === "number") return value.seconds * 1000;
  const parsed = new Date(value).getTime();
  return Number.isFinite(parsed) ? parsed : null;
}

export default function AdminDashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [applications, setApplications] = useState<Application[] | null>(null);
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [applicationError, setApplicationError] = useState("");
  const [categoryError, setCategoryError] = useState("");

  const isAdmin = !!user?.email && ADMIN_EMAILS.includes(user.email.toLowerCase());

  useEffect(() => onAuthStateChanged(auth, current => {
    setUser(current);
    setAuthReady(true);
  }), []);

  useEffect(() => {
    if (!isAdmin) return;
    const stopApplications = onSnapshot(collection(db, "businessApplications"), snapshot => {
      setApplications(snapshot.docs.map(item => item.data() as Application));
      setApplicationError("");
    }, () => {
      setApplications(null);
      setApplicationError("आवेदन डेटा नहीं पढ़ा जा सका। Firebase Rules प्रकाशित करें।");
    });
    const stopCategories = onSnapshot(collection(db, "categories"), snapshot => {
      setCategories(snapshot.docs.map(item => item.data() as Category));
      setCategoryError("");
    }, () => {
      setCategories(null);
      setCategoryError("कैटेगरी डेटा नहीं पढ़ा जा सका। Firebase Rules जाँचें।");
    });
    return () => { stopApplications(); stopCategories(); };
  }, [isAdmin]);

  const counts = useMemo(() => {
    const rows = applications || [];
    const now = Date.now();
    return {
      total: rows.length,
      pending: rows.filter(item => item.status === "pending").length,
      approved: rows.filter(item => item.status === "approved").length,
      expired: rows.filter(item => item.status === "approved" && timestampMillis(item.expiresAt) !== null && timestampMillis(item.expiresAt)! <= now).length,
      activeCategories: (categories || []).filter(item => item.active === true).length,
      inactiveCategories: (categories || []).filter(item => item.active !== true).length,
      totalCategories: (categories || []).length
    };
  }, [applications, categories]);

  if (!authReady) return <main className="admin-shell"><div className="admin-loading">Admin Dashboard लोड हो रहा है…</div></main>;
  if (!user) return <main className="admin-shell"><section className="admin-login-card"><ShieldCheck size={42}/><h1>ZARA SMART SUPER ADMIN</h1><p>Admin Dashboard खोलने के लिए अधिकृत Google अकाउंट से लॉगिन करें।</p><button onClick={() => signInWithPopup(auth, googleProvider)}><LogIn size={17}/> Google से लॉगिन करें</button><a href="/">होम पर वापस जाएँ</a></section></main>;
  if (!isAdmin) return <main className="admin-shell"><section className="admin-login-card"><ShieldCheck size={42}/><h1>Access नहीं मिला</h1><p>{user.email} को Super Admin की अनुमति नहीं है।</p><button onClick={() => signOut(auth)}><LogOut size={17}/> Logout</button></section></main>;

  const stats = [
    { label: "कुल रजिस्ट्रेशन", value: applications === null ? "—" : String(counts.total), note: applicationError || "सभी प्राप्त आवेदन", icon: Building2 },
    { label: "नए आवेदन", value: applications === null ? "—" : String(counts.pending), note: "मंज़ूरी की प्रतीक्षा में", icon: ClipboardList },
    { label: "मंज़ूर आवेदन", value: applications === null ? "—" : String(counts.approved), note: "LIVE/मंज़ूर आवेदन", icon: Globe },
    { label: "Expired आवेदन", value: applications === null ? "—" : String(counts.expired), note: "मंज़ूर आवेदन जिनकी अवधि पूरी हुई", icon: CalendarClock },
    { label: "Active कैटेगरी", value: categories === null ? "—" : String(counts.activeCategories), note: categoryError || `कुल ${counts.totalCategories} · बंद ${counts.inactiveCategories}`, icon: Tags },
    { label: "शिकायतें", value: "—", note: "Complaints रिकॉर्ड उपलब्ध होने पर दिखेंगे", icon: MessageSquareWarning }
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
        <div className="admin-section-title"><div><span className="admin-kicker">MANAGEMENT</span><h2>Admin मेन्यू</h2></div><span>13 मॉड्यूल</span></div>
        <div className="admin-modules-grid">
          {modules.map(({title,description,icon:Icon,href,status}) => <a className="admin-module-card" href={href} key={title}><span className="admin-module-icon"><Icon size={21}/></span><span className="admin-module-copy"><strong>{title}</strong><small>{description}</small></span><span className={status === "उपलब्ध" ? "admin-status-ready" : "admin-status-pending"}>{status}</span></a>)}
        </div>
      </section>
      <section className="admin-notice-panel"><ShieldCheck size={20}/><div><strong>डेटा सुरक्षा और स्थिति</strong><p>आवेदन और कैटेगरी की गिनती Firestore से लाइव आती है। मंज़ूरी पर LIVE बिज़नेस प्रोफाइल बनती है; सार्वजनिक डायरेक्टरी, प्रोफाइल और मालिक डैशबोर्ड उपलब्ध हैं। सदस्यता अवधि Admin द्वारा मैन्युअल रूप से बढ़ाई जाती है। वेबसाइट पर भुगतान या रसीद की प्रक्रिया नहीं है। अन्य मॉड्यूल के डेटा रिकॉर्ड Firestore में आने पर यहाँ दिखेंगे।</p></div></section>
      <footer className="admin-footer">ZARA SMART · हर सुविधा, एक ही जगह!</footer>
    </div>
  </main>;
}
