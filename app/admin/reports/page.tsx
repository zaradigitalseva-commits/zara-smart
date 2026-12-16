"use client";
import { useEffect,useMemo,useState } from "react";
import { onAuthStateChanged,signInWithPopup,signOut,User } from "firebase/auth";
import { collection,onSnapshot } from "firebase/firestore";
import { auth,db,googleProvider } from "@/lib/firebase";
import { ArrowLeft,ChartNoAxesCombined,LogIn,LogOut,Download } from "lucide-react";
const ADMINS=["zaradigitalseva@gmail.com","ngogrant454@gmail.com"];
type App={id:string;businessName?:string;category?:string;status?:string;createdAt?:any;expiresAt?:any};
function ms(v:any){if(!v)return 0;if(typeof v.toMillis==="function")return v.toMillis();if(v.seconds)return v.seconds*1000;return new Date(v).getTime()||0;}
export default function AdminReportsPage(){
 const [user,setUser]=useState<User|null>(null),[ready,setReady]=useState(false),[apps,setApps]=useState<App[]>([]),[error,setError]=useState("");
 const admin=!!user?.email&&ADMINS.includes(user.email.toLowerCase());
 useEffect(()=>onAuthStateChanged(auth,u=>{setUser(u);setReady(true)}),[]);
 useEffect(()=>{if(!admin)return;return onSnapshot(collection(db,"businessApplications"),s=>{setApps(s.docs.map(d=>({id:d.id,...d.data()} as App)));setError("")},e=>{console.error(e);setError("रिपोर्ट डेटा उपलब्ध नहीं। Firestore Rules जाँचें।")})},[admin]);
 const stats=useMemo(()=>({total:apps.length,pending:apps.filter(x=>x.status==="pending").length,approved:apps.filter(x=>x.status==="approved").length,rejected:apps.filter(x=>x.status==="rejected").length,expired:apps.filter(x=>x.status==="approved"&&ms(x.expiresAt)>0&&ms(x.expiresAt)<=Date.now()).length}),[apps]);
 const exportCsv=()=>{const rows=[["Business","Category","Status","Created","Expiry"],...apps.map(x=>[x.businessName||"",x.category||"",x.status||"",ms(x.createdAt)?new Date(ms(x.createdAt)).toISOString():"",ms(x.expiresAt)?new Date(ms(x.expiresAt)).toISOString():""])];const csv=rows.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(",")).join("\\n");const url=URL.createObjectURL(new Blob(["\\uFEFF"+csv],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="zara-smart-report.csv";a.click();URL.revokeObjectURL(url);};
 if(!ready)return <main className="register-page"><div className="register-card">लोड हो रहा है…</div></main>;
 if(!user||!admin)return <main className="register-page"><section className="register-card"><h1>Super Admin Login</h1>{user?<><p>Access नहीं मिला: {user.email}</p><button className="register-submit" onClick={()=>signOut(auth)}>Logout</button></>:<button className="register-submit" onClick={()=>signInWithPopup(auth,googleProvider)}><LogIn size={17}/> Google Login</button>}</section></main>;
 return <main className="register-page"><div className="register-wrap"><a className="register-back" href="/admin"><ArrowLeft size={17}/> Admin Dashboard</a><section className="register-card"><div className="register-heading"><span className="register-icon"><ChartNoAxesCombined size={25}/></span><div><span className="section-kicker">SUPER ADMIN</span><h1>रजिस्ट्रेशन रिपोर्ट</h1><p>Firestore के आवेदन रिकॉर्ड से तैयार लाइव सारांश।</p></div></div><div className="register-account">{user.email}<button className="admin-logout" onClick={()=>signOut(auth)}><LogOut size={15}/> Logout</button></div>
 {error&&<div className="register-notice">{error}</div>}<div className="admin-registration-summary"><span>कुल <b>{stats.total}</b></span><span>Pending <b>{stats.pending}</b></span><span>मंज़ूर <b>{stats.approved}</b></span><span>Reject <b>{stats.rejected}</b></span><span>Expired <b>{stats.expired}</b></span></div>
 <button className="register-submit" onClick={exportCsv} disabled={!apps.length}><Download size={17}/> CSV रिपोर्ट डाउनलोड करें</button>
 <div className="admin-app-list">{apps.slice().sort((a,b)=>ms(b.createdAt)-ms(a.createdAt)).map(x=><article className="admin-app-card" key={x.id}><div className="admin-app-head"><div><strong>{x.businessName||"बिज़नेस"}</strong><small>{x.category||"—"}</small></div><span className="admin-app-status">{x.status||"—"}</span></div><div className="admin-app-details"><p>आवेदन: {ms(x.createdAt)?new Date(ms(x.createdAt)).toLocaleString("hi-IN"):"—"}</p><p>Expiry: {ms(x.expiresAt)?new Date(ms(x.expiresAt)).toLocaleString("hi-IN"):"—"}</p></div></article>)}</div>
 </section></div></main>;
}