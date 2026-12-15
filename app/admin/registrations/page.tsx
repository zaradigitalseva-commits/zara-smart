"use client";

import { useEffect,useMemo,useState } from "react";
import { onAuthStateChanged,signInWithPopup,signOut,User } from "firebase/auth";
import { collection,doc,onSnapshot,orderBy,query,serverTimestamp,updateDoc,writeBatch } from "firebase/firestore";
import { auth,db,googleProvider } from "@/lib/firebase";
import { ArrowLeft,CheckCircle2,Clock3,LogIn,LogOut,ShieldCheck,XCircle } from "lucide-react";

const ADMINS=["zaradigitalseva@gmail.com","ngogrant454@gmail.com"];
type Application={id:string;businessName:string;ownerName:string;mobile:string;address:string;category:string;description:string;ownerUid:string;ownerEmail:string;status:string;createdAt:any;expiresAt?:any};

export default function AdminRegistrationsPage(){
 const [user,setUser]=useState<User|null>(null);const [ready,setReady]=useState(false);
 const [items,setItems]=useState<Application[]>([]);const [error,setError]=useState("");const [busy,setBusy]=useState("");
 const admin=!!user?.email&&ADMINS.includes(user.email.toLowerCase());
 useEffect(()=>onAuthStateChanged(auth,u=>{setUser(u);setReady(true);}),[]);
 useEffect(()=>{if(!admin)return;return onSnapshot(query(collection(db,"businessApplications"),orderBy("createdAt","desc")),s=>{setItems(s.docs.map(d=>({id:d.id,...d.data()} as Application)));setError("");},e=>{console.error(e);setError("आवेदन नहीं पढ़े जा सके। Firestore Rules प्रकाशित हैं या नहीं जाँचें।");});},[admin]);
 const pending=useMemo(()=>items.filter(x=>x.status==="pending"),[items]);
 const changeStatus=async(item:Application,status:"approved"|"rejected")=>{
  const days=status==="approved"?Number(window.prompt("मंज़ूरी के बाद कितने दिन की सदस्यता देनी है?", "30")):0;
  if(status==="approved"&&(!Number.isFinite(days)||days<1||days>3650)){setError("अवधि 1 से 3650 दिन के बीच रखें।");return;}
  if(!window.confirm(status==="approved"?item.businessName+" का आवेदन मंज़ूर करके "+days+" दिन की अवधि शुरू करें और सार्वजनिक प्रोफाइल LIVE करें?":item.businessName+" का आवेदन Reject करें?"))return;
  setBusy(item.id);setError("");
  try{
   const now=new Date();const expiry=new Date(now.getTime()+days*86400000);
   if(status==="approved"){
    const batch=writeBatch(db);
    batch.update(doc(db,"businessApplications",item.id),{status,reviewedAt:serverTimestamp(),reviewedBy:user?.email||"",approvedAt:serverTimestamp(),subscriptionDays:days,expiresAt:expiry});
    batch.set(doc(db,"businesses",item.id),{
     applicationId:item.id,businessName:item.businessName,ownerName:item.ownerName,mobile:item.mobile,address:item.address,
     category:item.category,description:item.description||"",ownerUid:item.ownerUid,ownerEmail:item.ownerEmail,
     status:"live",createdAt:serverTimestamp(),approvedAt:serverTimestamp(),expiresAt:expiry,
     about:item.description||"",whatsapp:item.mobile,hours:"",website:"",facebook:""
    });
    await batch.commit();
   }else{
    await updateDoc(doc(db,"businessApplications",item.id),{status,reviewedAt:serverTimestamp(),reviewedBy:user?.email||""});
   }
  }catch(e){console.error(e);setError("बदलाव सेव नहीं हुआ। Firestore Rules की जाँच करें।");}
  finally{setBusy("");}
 };
 if(!ready)return <main className="register-page"><div className="register-card">लोड हो रहा है…</div></main>;
 if(!user)return <main className="register-page"><div className="register-card"><h1>Admin Login</h1><button className="register-submit" onClick={()=>signInWithPopup(auth,googleProvider)}><LogIn size={17}/> Google Login</button></div></main>;
 if(!admin)return <main className="register-page"><div className="register-card"><h1>Access नहीं मिला</h1><p>{user.email}</p><button className="register-submit" onClick={()=>signOut(auth)}>Logout</button></div></main>;
 return <main className="register-page"><div className="register-wrap">
  <a className="register-back" href="/admin"><ArrowLeft size={17}/> Admin Dashboard</a>
  <section className="register-card">
   <div className="register-heading"><span className="register-icon"><ShieldCheck size={25}/></span><div><span className="section-kicker">ZARA SMART SUPER ADMIN</span><h1>नई रजिस्ट्रेशन</h1><p>आवेदन जाँचें, मंज़ूर करें या Reject करें। मंज़ूरी के बाद बिज़नेस की सार्वजनिक LIVE प्रोफाइल बन जाएगी और मालिक डैशबोर्ड खोल सकेगा।</p></div></div>
   <div className="register-account">लॉगिन: {user.email}<button className="admin-logout" onClick={()=>signOut(auth)}><LogOut size={15}/> Logout</button></div>
   <div className="admin-registration-summary"><span>कुल आवेदन <b>{items.length}</b></span><span>मंज़ूरी बाकी <b>{pending.length}</b></span></div>
   {error&&<div className="register-notice">{error}</div>}
   {items.length===0&&!error&&<div className="admin-empty">अभी कोई रजिस्ट्रेशन आवेदन नहीं आया है।</div>}
   <div className="admin-app-list">{items.map(item=><article className="admin-app-card" key={item.id}>
    <div className="admin-app-head"><div><strong>{item.businessName||"बिज़नेस"}</strong><small>{item.category} · {item.status==="pending"?"मंज़ूरी बाकी":item.status==="approved"?"मंज़ूर":"Reject"}</small></div><span className={"admin-app-status "+item.status}>{item.status}</span></div>
    <div className="admin-app-details"><p><b>मालिक:</b> {item.ownerName}</p><p><b>मोबाइल:</b> <a href={"tel:"+item.mobile}>{item.mobile}</a></p><p><b>ईमेल:</b> {item.ownerEmail}</p><p><b>पता:</b> {item.address}</p>{item.description&&<p><b>जानकारी:</b> {item.description}</p>}<p className="admin-app-id">Application ID: {item.id}</p></div>
    {item.status==="pending"&&<div className="admin-app-actions"><button disabled={!!busy} onClick={()=>changeStatus(item,"approved")}><CheckCircle2 size={16}/> आवेदन मंज़ूर करें</button><button className="reject" disabled={!!busy} onClick={()=>changeStatus(item,"rejected")}><XCircle size={16}/> Reject</button></div>}
    {item.status==="approved"&&item.expiresAt&&<p className="admin-app-expiry"><Clock3 size={15}/> Expiry: {new Date(item.expiresAt.seconds?item.expiresAt.seconds*1000:item.expiresAt).toLocaleString("hi-IN")}</p>}
   </article>)}</div>
  </section>
 </div></main>;
}
