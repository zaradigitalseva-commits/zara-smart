"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged, signInWithPopup, signOut, User } from "firebase/auth";
import { auth, googleProvider } from "@/lib/firebase";
import {
  Search, MapPin, Menu, Store, Hotel, Wrench, Hospital, Ambulance,
  Pill, House, CarFront, BookOpen, ShoppingBag, Utensils, HeartPulse,
  ArrowRight, ShieldCheck, LogIn, LogOut, X
} from "lucide-react";

const ADMIN_EMAILS = ["zaradigitalseva@gmail.com", "ngogrant454@gmail.com"];

const categories = [
  { name: "दुकानें", en: "Shops", detail: "किराना, कपड़े, मोबाइल और अन्य", icon: Store },
  { name: "होटल और रेस्टोरेंट", en: "Hotels & Food", detail: "होटल, ढाबे, कैफे और भोजन", icon: Hotel },
  { name: "स्थानीय सेवाएँ", en: "Services", detail: "इलेक्ट्रिशियन, प्लंबर, रिपेयर", icon: Wrench },
  { name: "अस्पताल और डॉक्टर", en: "Hospitals & Doctors", detail: "अस्पताल, क्लिनिक और डॉक्टर", icon: Hospital },
  { name: "एम्बुलेंस", en: "Ambulance", detail: "नज़दीकी उपलब्ध एम्बुलेंस", icon: Ambulance },
  { name: "मेडिकल", en: "Medical", detail: "मेडिकल स्टोर और लैब", icon: Pill },
  { name: "प्रॉपर्टी", en: "Property", detail: "मकान, फ्लैट और दुकान किराया/बिक्री", icon: House },
  { name: "वाहन सेवाएँ", en: "Vehicle Services", detail: "गैरेज, सर्विस और वाहन सहायता", icon: CarFront },
  { name: "शिक्षा और किताबें", en: "Education", detail: "किताबें, स्टेशनरी और क्लास", icon: BookOpen },
  { name: "खरीदारी", en: "Shopping", detail: "लोकल सामान और ज़रूरतें", icon: ShoppingBag },
  { name: "खाना और कैटरिंग", en: "Food Services", detail: "टिफिन, कैटरिंग और मिठाई", icon: Utensils },
  { name: "स्वास्थ्य सेवाएँ", en: "Healthcare", detail: "जाँच और स्वास्थ्य सुविधाएँ", icon: HeartPulse }
];

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [error, setError] = useState("");
  const isAdmin = !!user?.email && ADMIN_EMAILS.includes(user.email.toLowerCase());

  useEffect(() => onAuthStateChanged(auth, (current) => {
    setUser(current);
    setLoading(false);
  }), []);

  const login = async () => {
    setError("");
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Google Login नहीं हो पाया।");
    }
  };

  const logout = async () => {
    await signOut(auth);
  };

  const visibleCategories = categories.filter((item) =>
    (item.name + " " + item.en + " " + item.detail).toLowerCase().includes(query.toLowerCase())
  );

  return (
    <main>
      <header className="topbar">
        <a className="brand" href="/" aria-label="ZARA SMART Home">
          <span className="brand-mark">ZS</span>
          <span><strong>ZARA SMART</strong><small>हर सुविधा, एक ही जगह!</small></span>
        </a>
        <nav className="desktop-nav">
          <a href="#categories">कैटेगरी</a>
          <a href="#how">कैसे काम करता है</a>
          <a href="#owner">बिज़नेस जोड़ें</a>
        </nav>
        <div className="header-actions">
          {loading ? <span className="loading-dot">लोड हो रहा है…</span> : user ? (
            <>{isAdmin && <a className="login-button" href="/admin">Admin Dashboard</a>}<button className="login-button" onClick={logout}><LogOut size={17}/> Logout</button></>
          ) : (
            <button className="login-button" onClick={login}><LogIn size={17}/> Google Login</button>
          )}
          <button className="menu-button" aria-label="मेन्यू" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X/> : <Menu/>}</button>
        </div>
      </header>

      {menuOpen && <div className="mobile-menu">
        <a href="#categories" onClick={() => setMenuOpen(false)}>कैटेगरी</a>
        <a href="#how" onClick={() => setMenuOpen(false)}>कैसे काम करता है</a>
        <a href="#owner" onClick={() => setMenuOpen(false)}>बिज़नेस जोड़ें</a>
      </div>}

      <section className="hero">
        <div className="hero-content">
          <div className="eyebrow"><MapPin size={15}/> आपके शहर की लोकल डायरेक्टरी</div>
          <h1>आपकी हर ज़रूरत,<br/><span>अब एक ही जगह।</span></h1>
          <p>दुकानें, सेवाएँ, होटल, अस्पताल और बहुत कुछ — अपने शहर में आसानी से खोजें।</p>
          <div className="search-panel">
            <Search size={21}/>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="क्या खोज रहे हैं? जैसे डॉक्टर, दुकान, प्लंबर…" aria-label="कैटेगरी खोजें"/>
            <button onClick={() => document.getElementById("categories")?.scrollIntoView({ behavior: "smooth" })}>खोजें <ArrowRight size={16}/></button>
          </div>
          <div className="hero-points"><span><ShieldCheck size={16}/> Admin द्वारा मंज़ूर लिस्टिंग</span><span><MapPin size={16}/> आपके शहर की सुविधाएँ</span></div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="orbit orbit-one"></div><div className="orbit orbit-two"></div>
          <div className="hero-center"><span>ZS</span><strong>SMART<br/>CITY</strong></div>
          <div className="float-card card-a"><Store/><span>लोकल दुकानें</span></div>
          <div className="float-card card-b"><HeartPulse/><span>हेल्थकेयर</span></div>
          <div className="float-card card-c"><Wrench/><span>सर्विस</span></div>
        </div>
      </section>

      <section className="category-section" id="categories">
        <div className="section-heading"><div><span className="section-kicker">EXPLORE YOUR CITY</span><h2>आप क्या खोज रहे हैं?</h2><p>अपनी ज़रूरत की कैटेगरी चुनें।</p></div><span className="category-count">{visibleCategories.length} कैटेगरी</span></div>
        <div className="category-grid">
          {visibleCategories.map((item) => {
            const Icon = item.icon;
            return <button className="category-card" key={item.en} onClick={() => setError("कैटेगरी और LIVE लिस्टिंग का अगला चरण अभी बनाया जा रहा है।")}>
              <span className="category-icon"><Icon size={25}/></span>
              <span className="category-copy"><strong>{item.name}</strong><small>{item.detail}</small></span>
              <ArrowRight className="category-arrow" size={18}/>
            </button>;
          })}
        </div>
        {visibleCategories.length === 0 && <p className="empty-state">कोई कैटेगरी नहीं मिली। दूसरा शब्द खोजें।</p>}
      </section>

      <section className="owner-section" id="owner">
        <div><span className="section-kicker">FOR LOCAL BUSINESS OWNERS</span><h2>अपना बिज़नेस भी जोड़ें</h2><p>अपनी दुकान, सर्विस या सुविधा की जानकारी जोड़ें और अपनी अलग मिनी वेबसाइट बनाएँ। Admin की मंज़ूरी के बाद आपकी लिस्टिंग LIVE होगी।</p></div>
        <div className="owner-side"><div className="owner-icon"><Store size={28}/></div><strong>अपने बिज़नेस को ऑनलाइन पहचान दें</strong><span>आसान रजिस्ट्रेशन · अलग मालिक डैशबोर्ड · Admin approval</span>{loading ? null : user ? <a className="owner-register-button" href="/register">बिज़नेस रजिस्टर करें <ArrowRight size={17}/></a> : <button onClick={login}>Google Login से शुरू करें <ArrowRight size={17}/></button>}</div>
      </section>

      <section className="how-section" id="how">
        <span className="section-kicker">SIMPLE & TRUSTED</span><h2>कैसे काम करता है?</h2>
        <div className="steps"><div><b>01</b><strong>खोजें</strong><p>अपने शहर में दुकान या सेवा खोजें।</p></div><div><b>02</b><strong>जानकारी देखें</strong><p>मंज़ूर बिज़नेस की प्रोफाइल और संपर्क देखें।</p></div><div><b>03</b><strong>सीधे संपर्क करें</strong><p>अपनी ज़रूरत के अनुसार बिज़नेस से बात करें।</p></div></div>
      </section>

      <footer><a className="footer-brand" href="/">ZARA SMART</a><span>हर सुविधा, एक ही जगह!</span><small>© {new Date().getFullYear()} ZARA SMART. सभी अधिकार सुरक्षित।</small></footer>
      {error && <div className="toast" role="status">{error}<button onClick={() => setError("")}>×</button></div>}
    </main>
  );
}