"use client";

import { useEffect, useMemo, useState } from "react";
import { onAuthStateChanged, signInWithPopup, signOut, User } from "firebase/auth";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { auth, db, googleProvider } from "@/lib/firebase";
import {
  Search, MapPin, Menu, Store, Hotel, Wrench, Hospital, Ambulance,
  Pill, House, CarFront, BookOpen, ShoppingBag, Utensils, HeartPulse,
  ArrowRight, ShieldCheck, LogIn, LogOut, X, Tags
} from "lucide-react";

const ADMIN_EMAILS = ["zaradigitalseva@gmail.com", "ngogrant454@gmail.com"];
type Category = { id: string; name: string; active: boolean };
const iconFor = (name: string) => {
  const value = name.toLowerCase();
  if (/होटल|रेस्टोरेंट|food|कैटरिंग|खाना/.test(value)) return Hotel;
  if (/सेवा|service|रिपेयर|इलेक्ट्रिशियन/.test(value)) return Wrench;
  if (/अस्पताल|डॉक्टर|hospital|clinic/.test(value)) return Hospital;
  if (/एम्बुलेंस|ambulance/.test(value)) return Ambulance;
  if (/मेडिकल|दवा|medical/.test(value)) return Pill;
  if (/प्रॉपर्टी|मकान|property|रियल/.test(value)) return House;
  if (/वाहन|गाड़ी|vehicle|garage/.test(value)) return CarFront;
  if (/शिक्षा|किताब|education|school/.test(value)) return BookOpen;
  if (/खरीदारी|shopping/.test(value)) return ShoppingBag;
  if (/स्वास्थ्य|health/.test(value)) return HeartPulse;
  return Store;
};

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [queryText, setQueryText] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoryError, setCategoryError] = useState("");
  const isAdmin = !!user?.email && ADMIN_EMAILS.includes(user.email.toLowerCase());

  useEffect(() => onAuthStateChanged(auth, current => {
    setUser(current);
    setLoading(false);
  }), []);

  useEffect(() => {
    const activeQuery = query(collection(db, "categories"), where("active", "==", true));
    return onSnapshot(activeQuery, snapshot => {
      setCategories(snapshot.docs
        .map(item => ({ id: item.id, name: String(item.data().name || ""), active: true }))
        .filter(item => item.name.trim())
        .sort((a, b) => a.name.localeCompare(b.name, "hi")));
      setCategoryError("");
      setCategoriesLoading(false);
    }, error => {
      console.error("Public categories failed", error);
      setCategoryError("कैटेगरी लोड नहीं हुई। Admin से Firestore Rules और कैटेगरी सेटिंग जाँचें।");
      setCategories([]);
      setCategoriesLoading(false);
    });
  }, []);

  const login = async () => {
    setNotice("");
    try { await signInWithPopup(auth, googleProvider); }
    catch (e) { setNotice(e instanceof Error ? e.message : "Google Login नहीं हो पाया।"); }
  };
  const logout = async () => {
    try { await signOut(auth); }
    catch { setNotice("Logout नहीं हो पाया। दोबारा कोशिश करें।"); }
  };

  const visibleCategories = useMemo(() => {
    const term = queryText.trim().toLocaleLowerCase();
    return categories.filter(item => item.name.toLocaleLowerCase().includes(term));
  }, [categories, queryText]);

  return (
    <main>
      <header className="topbar">
        <a className="brand" href="/" aria-label="ZARA SMART Home">
          <span className="brand-mark">ZS</span>
          <span><strong>ZARA SMART</strong><small>हर सुविधा, एक ही जगह!</small></span>
        </a>
        <nav className="desktop-nav">
          <a href="#categories">कैटेगरी</a><a href="#how">कैसे काम करता है</a><a href="#owner">बिज़नेस जोड़ें</a>
        </nav>
        <div className="header-actions">
          {loading ? <span className="loading-dot">लोड हो रहा है…</span> : user ? (
            <>{isAdmin && <a className="login-button" href="/admin">Admin Dashboard</a>}{user && !isAdmin && <a className="login-button" href="/owner">मेरा डैशबोर्ड</a>}<button className="login-button" onClick={logout}><LogOut size={17}/> Logout</button></>
          ) : <button className="login-button" onClick={login}><LogIn size={17}/> Google Login</button>}
          <button className="menu-button" aria-label="मेन्यू" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X/> : <Menu/>}</button>
        </div>
      </header>

      {menuOpen && <div className="mobile-menu">
        <a href="#categories" onClick={() => setMenuOpen(false)}>कैटेगरी</a><a href="#how" onClick={() => setMenuOpen(false)}>कैसे काम करता है</a><a href="#owner" onClick={() => setMenuOpen(false)}>बिज़नेस जोड़ें</a>
        {isAdmin && <a href="/admin" onClick={() => setMenuOpen(false)}>Admin Dashboard</a>}{user && !isAdmin && <a href="/owner" onClick={() => setMenuOpen(false)}>मेरा डैशबोर्ड</a>}
      </div>}

      <section className="hero">
        <div className="hero-content">
          <div className="eyebrow"><MapPin size={15}/> आपके शहर की लोकल डायरेक्टरी</div>
          <h1>आपकी हर ज़रूरत,<br/><span>अब एक ही जगह।</span></h1>
          <p>दुकानें, सेवाएँ, होटल, अस्पताल और बहुत कुछ — अपने शहर में आसानी से खोजें।</p>
          <div className="search-panel">
            <Search size={21}/>
            <input value={queryText} onChange={e => setQueryText(e.target.value)} placeholder="क्या खोज रहे हैं? जैसे डॉक्टर, दुकान, प्लंबर…" aria-label="कैटेगरी खोजें"/>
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
        <div className="section-heading"><div><span className="section-kicker">EXPLORE YOUR CITY</span><h2>आप क्या खोज रहे हैं?</h2><p>Admin द्वारा चालू की गई कैटेगरी यहाँ अपने-आप दिखाई देंगी।</p></div><span className="category-count">{categoriesLoading ? "…" : visibleCategories.length + " कैटेगरी"}</span></div>
        {categoryError && <p className="empty-state" role="alert">{categoryError}</p>}
        <div className="category-grid">
          {visibleCategories.map(item => {
            const Icon = iconFor(item.name);
            return <button className="category-card" key={item.id} onClick={() => { window.location.href = "/businesses?category=" + encodeURIComponent(item.name); }}>
              <span className="category-icon"><Icon size={25}/></span>
              <span className="category-copy"><strong>{item.name}</strong><small>इस कैटेगरी के बिज़नेस</small></span>
              <ArrowRight className="category-arrow" size={18}/>
            </button>;
          })}
        </div>
        {!categoriesLoading && !categoryError && visibleCategories.length === 0 && <p className="empty-state">{categories.length ? "कोई कैटेगरी नहीं मिली। दूसरा शब्द खोजें।" : "अभी कोई सक्रिय कैटेगरी नहीं है। Admin Dashboard से कैटेगरी जोड़ें।"}</p>}
        {categoriesLoading && <p className="empty-state">कैटेगरी लोड हो रही हैं…</p>}
      </section>

      <section className="owner-section" id="owner">
        <div><span className="section-kicker">FOR LOCAL BUSINESS OWNERS</span><h2>अपना बिज़नेस भी जोड़ें</h2><p>अपनी दुकान, सर्विस या सुविधा की जानकारी जोड़ें। Admin की जाँच और मंज़ूरी के बाद अगला चरण पूरा होने पर आपकी लिस्टिंग सार्वजनिक होगी।</p></div>
        <div className="owner-side"><div className="owner-icon"><Store size={28}/></div><strong>अपने बिज़नेस को ऑनलाइन पहचान दें</strong><span>आसान रजिस्ट्रेशन · अलग मालिक डैशबोर्ड · Admin approval</span>{loading ? null : user ? <a className="owner-register-button" href="/register">बिज़नेस रजिस्टर करें <ArrowRight size={17}/></a> : <button onClick={login}>Google Login से शुरू करें <ArrowRight size={17}/></button>}</div>
      </section>

      <section className="how-section" id="how">
        <span className="section-kicker">SIMPLE & TRUSTED</span><h2>कैसे काम करता है?</h2>
        <div className="steps"><div><b>01</b><strong>खोजें</strong><p>अपने शहर की कैटेगरी चुनें।</p></div><div><b>02</b><strong>जानकारी देखें</strong><p>मंज़ूर और LIVE बिज़नेस की प्रोफाइल देखें।</p></div><div><b>03</b><strong>सीधे संपर्क करें</strong><p>अपनी ज़रूरत के अनुसार बिज़नेस से बात करें।</p></div></div>
      </section>

      <footer><a className="footer-brand" href="/">ZARA SMART</a><span>हर सुविधा, एक ही जगह!</span><small>© {new Date().getFullYear()} ZARA SMART. सभी अधिकार सुरक्षित।</small></footer>
      {notice && <div className="toast" role="status">{notice}<button onClick={() => setNotice("")}>×</button></div>}
    </main>
  );
}
