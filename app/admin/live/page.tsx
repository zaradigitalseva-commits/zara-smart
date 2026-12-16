"use client";
import { useEffect, useState } from "react";
import { onAuthStateChanged, signInWithPopup, signOut, User } from "firebase/auth";
import { collection, onSnapshot } from "firebase/firestore";
import { auth, db, googleProvider } from "@/lib/firebase";
import { ArrowLeft, Globe, LogIn, LogOut, MapPin, Phone } from "lucide-react";
const ADMINS=["zaradigitalseva@gmail.com","ngogrant454@gmail.com"];
type Row={id:string;businessName?:string;category?:string;ownerName?:string;mobile?:string;address?:string;status?:string;expiresAt?:any};
function time(v:any){if(!v)return 0;if(typeof v.toMillis==="function")return v.toMillis();if(v.seconds)return v.seconds*1000;return new Date(v).getTime()||0;}
export default function AdminLivePage(){
 const [user,setUser]=useState<User|null>(null),[ready,setReady]=useState(false),[rows,setRows]=useState<Row[]>([]),[error,setError]=useState("");
 const admin=!!user?.email&&ADMINS.includes(user.email.toLowerCase());
 useEffect(()=>onAuthStateChanged(auth,u=>{setUser(u);setReady(true)}),[]);
 useEffect(()=>{if(!admin)return;return onSnapshot(collection(db,"businesses"),s=>{setRows(s.docs.map(d=>({id:d.id,...d.data()} as Row)).sort((a,b)=>time(b.expiresAt)-time(a.expiresAt)));setError("")},e=>{console.error(e);setError("LIVE रिकॉर्ड नहीं पढ़े जा सके। Firestore Rules प्रकाशित हैं या नहीं जाँचें।")})},[admin]);
 if(!ready)return <main className="register-page"><div className="register-card">लोड हो रहा है…</div></main>;
 if(!user||!admin)return <main className="register-page"><section className="register-card"><h1>Super Admin Login</h1>{user?<><p>Access नहीं मिला: {user.email}</p><button className="register-submit" onClick={()=>signOut(auth)}>Logout</button></>:<button className="register-submit" onClick={()=>signInWithPopup(auth,googleProvider)}><LogIn size={17}/> Google Login</button>}</section></main>;
 const active=rows.filter(x=>x.status==="live"&&time(x.expiresAt)>Date.now()),expired=rows.filter(x=>x.status==="live"&&time(x.expiresAt)<=Date.now());
 return <main className="register-page"><div className="register-wrap"><a className="register-back" href="/admin"><ArrowLeft size={17}/> Admin Dashboard</a><section className="register-card">
 <div className="register-heading"><span className="register-icon"><Globe size={25}/></span><div><span className="section-kicker">SUPER ADMIN</span><h1>LIVE वेबसाइट नियंत्रण</h1><p>सभी सार्वजनिक बिज़नेस प्रोफाइल और उनकी अवधि।</p></div></div>
 <div className="admin-registration-summary"><span>कुल रिकॉर्ड <b>{rows.length}</b></span><span>LIVE <b>{active.length}</b></span><span>समाप्त <b>{expired.length}</b></span></div>
 {error&&<div className="register-notice">{error}</div>}{!error&&rows.length===0&&<div className="admin-empty">अभी कोई बिज़नेस रिकॉर्ड नहीं है।</div>}
 <div className="admin-app-list">{rows.map(x=>{const liveNow=x.status==="live"&&time(x.expiresAt)>Date.now();return <article className="admin-app-card" key={x.id}><div className="admin-app-head"><div><strong>{x.businessName||"बिज़नेस"}</strong><small>{x.category||"कैटेगरी नहीं"} · {x.ownerName||"मालिक"}</small></div><span className={"admin-app-status "+(liveNow?"approved":"rejected")}>{liveNow?"LIVE":"समाप्त / बंद"}</span></div><div className="admin-app-details"><p><Phone size={15}/> {x.mobile||"—"}</p><p><MapPin size={15}/> {x.address||"—"}</p><p>Expiry: {time(x.expiresAt)?new Date(time(x.expiresAt)).toLocaleString("hi-IN"):"—"}</p></div><div className="admin-app-actions"><a href={"/businesses/"+x.id}>प्रोफाइल देखें</a>{x.mobile&&<a href={"tel:"+x.mobile}>कॉल करें</a>}</div></article>})}</div>
 <p className="register-note">यह पेज निगरानी के लिए है। LIVE/expiry बदलने का नियंत्रण Registration और Subscription पेज में Admin के पास है।</p>
 </section></div></main>;
}