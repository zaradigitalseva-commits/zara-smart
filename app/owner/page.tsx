"use client";

import { useEffect, useState, FormEvent } from "react";
import { onAuthStateChanged, signInWithPopup, signOut, User } from "firebase/auth";
import { collection, onSnapshot, query, where, doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { auth, db, googleProvider } from "@/lib/firebase";
import { ArrowLeft, LogIn, LogOut, Save, Store } from "lucide-react";

type Application={id:string;businessName?:string;category?:string;address?:string;mobile?:string;status?:string;createdAt?:any};
type Business={id:string;businessName?:string;category?:string;address?:string;mobile?:string;about?:string;whatsapp?:string;hours?:string;website?:string;facebook?:string;status?:string;expiresAt?:any};
export default function OwnerDashboard(){
 const [user,setUser]=useState<User|null>(null);const [ready,setReady]=useState(false);const [items,setItems]=useState<Business[]>([]);const [applications,setApplications]=useState<Application[]>([]);const [selected,setSelected]=useState("");const [form,setForm]=useState({about:"",whatsapp:"",hours:"",website:"",facebook:""});const [notice,setNotice]=useState("");const [busy,setBusy]=useState(false);
 useEffect(()=>onAuthStateChanged(auth,u=>{setUser(u);setReady(true);}),[]);
 useEffect(()=>{if(!user)return;const stopBusinesses=onSnapshot(query(collection(db,"businesses"),where("ownerUid","==",user.uid)),s=>{const rows=s.docs.map(d=>({id:d.id,...d.data()} as Business));setItems(rows);if(!selected&&rows[0])setSelected(rows[0].id);},e=>{console.error(e);setNotice("आपके बिज़नेस रिकॉर्ड नहीं पढ़े जा सके। Firebase Rules जाँचें।");});const stopApplications=onSnapshot(query(collection(db,"businessApplications"),where("ownerUid","==",user.uid)),s=>setApplications(s.docs.map(d=>({id:d.id,...d.data()} as Application))),e=>{console.error(e);setNotice("आपके आवेदन की स्थिति नहीं पढ़ी जा सकी। Firebase Rules जाँचें।");});return()=>{stopBusinesses();stopApplications();};},[user,selected]);
 const current=items.find(x=>x.id===selected);
 useEffect(()=>{if(current)setForm({about:current.about||"",whatsapp:current.whatsapp||"",hours:current.hours||"",website:current.website||"",facebook:current.facebook||""});},[current?.id,current?.about,current?.whatsapp,current?.hours,current?.website,current?.facebook]);
 const save=async(e:FormEvent)=>{e.preventDefault();if(!current)return;setBusy(true);setNotice("");try{await updateDoc(doc(db,"businesses",current.id),{...form,updatedAt:serverTimestamp()});setNotice("जानकारी सफलतापूर्वक सेव हो गई।");}catch(err){console.error(err);setNotice("सेव नहीं हुआ। केवल LIVE बिज़नेस के मालिक की अनुमति जाँचें।");}finally{setBusy(false);}};
 if(!ready)return <main className="register-page"><div className="register-card">लोड हो रहा है…</div></main>;
 if(!user)return <main className="register-page"><div className="register-card"><h1>मालिक Google Login</h1><p>अपने रजिस्ट्रेशन वाले Google अकाउंट से लॉगिन करें।</p><button className="register-submit" onClick={()=>signInWithPopup(auth,googleProvider)}><LogIn size={17}/> Google Login</button><a className="register-back" href="/">होम</a></div></main>;
 return <main className="register-page"><div className="register-wrap"><a className="register-back" href="/"><ArrowLeft size={17}/> होम</a><section className="register-card">
 <div className="register-heading"><span className="register-icon"><Store size={25}/></span><div><span className="section-kicker">ZARA SMART OWNER</span><h1>मेरा बिज़नेस</h1><p>अपनी LIVE लिस्टिंग की संपर्क और प्रोफाइल जानकारी अपडेट करें।</p></div></div>
 <div className="register-account">{user.email}<button className="admin-logout" onClick={()=>signOut(auth)}><LogOut size={15}/> Logout</button></div>
 {items.length>1&&<label>बिज़नेस चुनें<select value={selected} onChange={e=>setSelected(e.target.value)}>{items.map(x=><option key={x.id} value={x.id}>{x.businessName}</option>)}</select></label>}
 {!items.length&&<div className="register-notice">{applications.length?<>आपके आवेदन की स्थिति: {applications.map(a=><p key={a.id}><b>{a.businessName||"बिज़नेस"}</b> — {a.status==="pending"?"मंज़ूरी की प्रतीक्षा में":a.status==="rejected"?"आवेदन अस्वीकार":a.status==="approved"?"मंज़ूर — LIVE प्रोफाइल तैयार हो रही है":a.status}</p>)}</>:"आपके Google अकाउंट से कोई आवेदन या LIVE बिज़नेस नहीं मिला।"}</div>}
 {current&&<><div className="admin-app-details"><p><b>{current.businessName}</b> · {current.category}</p><p>{current.address}</p><p>मोबाइल: {current.mobile||"—"}</p><p>स्थिति: {current.status==="live"?"LIVE":"अभी LIVE नहीं"}</p></div>
 <form onSubmit={save}><div className="register-fields">
 <label className="register-full">बिज़नेस के बारे में<textarea rows={4} maxLength={1000} value={form.about} onChange={e=>setForm({...form,about:e.target.value})} placeholder="अपने बिज़नेस की जानकारी"/></label>
 <label>WhatsApp नंबर<input inputMode="numeric" maxLength={10} value={form.whatsapp} onChange={e=>setForm({...form,whatsapp:e.target.value.replace(/\D/g,"").slice(0,10)})} placeholder="10 अंकों का नंबर"/></label>
 <label>खुलने का समय<input value={form.hours} onChange={e=>setForm({...form,hours:e.target.value})} placeholder="सुबह 10 से रात 9"/></label>
 <label>वेबसाइट<input type="url" value={form.website} onChange={e=>setForm({...form,website:e.target.value})} placeholder="https://"/></label>
 <label>Facebook लिंक<input type="url" value={form.facebook} onChange={e=>setForm({...form,facebook:e.target.value})} placeholder="https://facebook.com/..."/></label>
 </div><button className="register-submit" type="submit" disabled={busy||current.status!=="live"}><Save size={17}/>{busy?"सेव हो रहा है…":"प्रोफाइल सेव करें"}</button></form></>}
 {notice&&<div className="register-notice">{notice}</div>}
 </section></div></main>;
}
