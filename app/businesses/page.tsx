"use client";

import { useEffect, useState } from "react";
import { collection, onSnapshot, query, Timestamp, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { ArrowLeft, MapPin, Phone, Search, Store } from "lucide-react";

type Business = { id:string; businessName?:string; ownerName?:string; category?:string; address?:string; mobile?:string; description?:string; about?:string; whatsapp?:string; hours?:string; website?:string; facebook?:string; expiresAt?:any };
export default function BusinessesPage(){
 const [items,setItems]=useState<Business[]>([]); const [category,setCategory]=useState(""); const [term,setTerm]=useState(""); const [loading,setLoading]=useState(true); const [error,setError]=useState("");
 useEffect(()=>{const params=new URLSearchParams(window.location.search);setCategory(params.get("category")||"");},[]);
 useEffect(()=>{
  const constraints:any[]=[where("status","==","live"),where("expiresAt",">",Timestamp.now())];
  if(category)constraints.push(where("category","==",category));
  const q=query(collection(db,"businesses"),...constraints);
  return onSnapshot(q,s=>{setItems(s.docs.map(d=>({id:d.id,...d.data()} as Business)));setLoading(false);setError("");},e=>{console.error(e);setError("LIVE बिज़नेस लोड नहीं हुए। Firestore Rules और Index जाँचें।");setLoading(false);});
 },[category]);
 const shown=items.filter(x=>[x.businessName,x.category,x.address,x.description,x.about].join(" ").toLowerCase().includes(term.toLowerCase()));
 return <main className="register-page"><div className="register-wrap"><a className="register-back" href="/"><ArrowLeft size={17}/> होम</a><section className="register-card">
 <div className="register-heading"><span className="register-icon"><Store size={25}/></span><div><span className="section-kicker">ZARA SMART DIRECTORY</span><h1>{category||"सभी LIVE बिज़नेस"}</h1><p>Admin द्वारा मंज़ूर और अभी LIVE बिज़नेस की सूची।</p></div></div>
 <label className="business-search"><Search size={18}/><input value={term} onChange={e=>setTerm(e.target.value)} placeholder="नाम, पता या सेवा खोजें"/></label>
 {error&&<div className="register-notice">{error}</div>}
 {loading&&<div className="admin-empty">LIVE बिज़नेस लोड हो रहे हैं…</div>}
 {!loading&&!error&&shown.length===0&&<div className="admin-empty">इस कैटेगरी में अभी कोई LIVE बिज़नेस नहीं मिला।</div>}
 <div className="admin-app-list">{shown.map(b=><article className="admin-app-card" key={b.id}><div className="admin-app-head"><div><strong>{b.businessName||"बिज़नेस"}</strong><small>{b.category||""}</small></div><span className="admin-app-status approved">LIVE</span></div>
 {b.description&&<p>{b.description}</p>}{b.about&&<p>{b.about}</p>}
 <div className="admin-app-details">{b.address&&<p><MapPin size={15}/> {b.address}</p>}{b.mobile&&<p><Phone size={15}/> <a href={"tel:"+b.mobile}>{b.mobile}</a></p>}{b.hours&&<p>समय: {b.hours}</p>}</div>
 <div className="admin-app-actions"><a href={"/businesses/"+b.id}>प्रोफाइल देखें</a>{b.mobile&&<a href={"tel:"+b.mobile}>कॉल करें</a>}{b.whatsapp&&<a href={"https://wa.me/91"+b.whatsapp.replace(/\D/g,"")} target="_blank" rel="noopener noreferrer">WhatsApp</a>}{b.website&&<a href={b.website.startsWith("http")?b.website:"https://"+b.website} target="_blank" rel="noopener noreferrer">वेबसाइट</a>}</div>
 </article>)}</div>
 </section></div></main>;
}
