"use client";

import { useEffect, useState, FormEvent } from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import { collection, onSnapshot, query, where, doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { auth, db, googleProvider } from "@/lib/firebase";
import { signInWithPopup, signOut } from "firebase/auth";
import { ArrowLeft, Store, LogOut, Save, ShieldCheck } from "lucide-react";

type Business = { id:string; businessName:string; ownerUid:string; ownerEmail:string; ownerName:string; mobile:string; address:string; category:string; description:string; status:string; expiresAt?:any; about?:string; whatsapp?:string; hours?:string; website?:string; facebook?:string; };
export default function OwnerDashboard(){
 const [user,setUser]=useState<User|null>(null); const [ready,setReady]=useState(false);
 const [items,setItems]=useState<Business[]>([]); const [selected,setSelected]=useState("");
 const [about,setAbout]=useState(""); const [whatsapp,setWhatsapp]=useState(""); const [hours,setHours]=useState(""); const [website,setWebsite]=useState(""); const [facebook,setFacebook]=useState("");
 const [notice,setNotice]=useState(""); const [busy,setBusy]=useState(false);
 useEffect(()=>onAuthStateChanged(auth,u=>{setUser(u);setReady(true);}),[]);
 useEffect(()=>{if(!user)return;return onSnapshot(query(collection(db,"businesses"),where("ownerUid","==",user.uid)),s=>{const rows=s.docs.map(d=>({id:d.id,...d.data()} as Business));setItems(rows);if(!selected&&rows[0])setSelected(rows[0].id);},e=>{console.error(e);setNotice("बिज़नेस डेटा नहीं खुला। Firestore Rules प्रकाशित हैं या नहीं जाँचें।");});},[user,selected]);
 const current=items.find(x=>x.id===selected)||items[0];\n const expiryMillis=current?.expiresAt?.toMillis?.() ?? (typeof current?.expiresAt?.seconds==="number" ? current.expiresAt.seconds*1000 : 0);\n const isExpired=!!current && (!expiryMillis || expiryMillis<=Date.now());
 useEffect(()=>{if(current){setAbout(current.about||current.description||"");setWhatsapp(current.whatsapp||current.mobile||"");setHours(current.hours||"");setWebsite(current.website||"");setFacebook(current.facebook||"");}},[current?.id]);
 const save=async(e:FormEvent)=>{e.preventDefault();if(!current)return;setBusy(true);setNotice("");try{await updateDoc(doc(db,"businesses",current.id),{about:about.trim(),whatsapp:whatsapp.trim(),hours:hours.trim(),website:website.trim(),facebook:facebook.trim(),updatedAt:serverTimestamp()});setNotice("जानकारी सेव हो गई।");}catch(err){console.error(err);setNotice("सेव नहीं हुआ। Firestore Rules जाँचें।");}finally{setBusy(false);}};
 if(!ready)return <main className="register-page"><div className="register-card">लोड हो रहा है…</div></main>;
 if(!user)return <main className="register-page"><div className="register-card"><h1>Owner Login</h1><p>अपने बिज़नेस का डैशबोर्ड खोलने के लिए Google Login करें।</p><button className="register-submit" onClick={()=>signInWithPopup(auth,googleProvider)}>Google Login</button></div></main>;
 return <main className="register-page"><div className="register-wrap"><a className="register-back" href="/"><ArrowLeft size={17}/> होम</a><section className="register-card">
 <div className="register-heading"><span className="register-icon"><Store size={25}/></span><div><span className="section-kicker">ZARA SMART OWNER PANEL</span><h1>मालिक डैशबोर्ड</h1><p>{user.email}</p></div></div>
 <div className="register-account"><ShieldCheck size={17}/> आपका डैशबोर्ड केवल आपके Google अकाउंट के बिज़नेस दिखाता है।<button className="admin-logout" onClick={()=>signOut(auth)}><LogOut size={15}/> Logout</button></div>
 {items.length===0?<div className="admin-empty"><strong>अभी कोई LIVE बिज़नेस नहीं मिला।</strong><p>आपका आवेदन Admin द्वारा मंज़ूर होने और LIVE किए जाने के बाद यहाँ दिखाई देगा।</p><a href="/register">बिज़नेस रजिस्टर करें</a></div>:<>
 <label className="owner-select-label">अपना बिज़नेस चुनें<select className="owner-business-select" value={current?.id||""} onChange={e=>setSelected(e.target.value)}>{items.map(x=><option key={x.id} value={x.id}>{x.businessName} · {x.status}</option>)}</select></label>
 {current&&<><div className="owner-business-summary"><strong>{current.businessName}</strong><span>{current.category} · {isExpired?"सदस्यता समाप्त":"LIVE"}</span><small>{current.address}</small>{!isExpired&&<a href={"/business/"+current.id} target="_blank" rel="noreferrer">मेरी सार्वजनिक वेबसाइट देखें ↗</a>}{isExpired&&<small>आपकी सदस्यता समाप्त है। Admin से संपर्क करके रिन्यूअल कराएँ।</small>}</div>
 <form onSubmit={save}><div className="register-fields">
 <label className="register-full">बिज़नेस के बारे में जानकारी<textarea rows={5} maxLength={2000} value={about} onChange={e=>setAbout(e.target.value)} placeholder="अपने बिज़नेस, सुविधाओं और खासियत के बारे में लिखें"/></label>
 <label>WhatsApp नंबर<input value={whatsapp} onChange={e=>setWhatsapp(e.target.value)} inputMode="tel" placeholder="10 अंकों का नंबर"/></label>
 <label>खुलने का समय<input value={hours} onChange={e=>setHours(e.target.value)} placeholder="जैसे सुबह 10 से रात 9 बजे"/></label>
 <label className="register-full">वेबसाइट लिंक<input type="url" value={website} onChange={e=>setWebsite(e.target.value)} placeholder="https://..."/></label>
 <label className="register-full">Facebook लिंक<input type="url" value={facebook} onChange={e=>setFacebook(e.target.value)} placeholder="https://facebook.com/..."/></label>
 </div><p className="register-note">अभी फोटो अपलोड सुविधा शामिल नहीं है। फोटो के लिए Firebase Storage का paid plan अपने-आप चालू नहीं किया जाएगा।</p><button className="register-submit" disabled={busy}><Save size={17}/>{busy?"सेव हो रहा है…":"जानकारी सेव करें"}</button></form></>}
 </>}
 {notice&&<div className="register-notice" role="status">{notice}</div>}
 </section></div></main>;
}
