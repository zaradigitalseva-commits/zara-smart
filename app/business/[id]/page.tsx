"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { collection, doc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { ArrowLeft, MapPin, Phone, MessageCircle, Clock3, Store } from "lucide-react";

type Business={businessName:string;category:string;address:string;mobile:string;ownerName:string;status:string;about?:string;description?:string;whatsapp?:string;hours?:string;website?:string;facebook?:string;};
export default function PublicBusinessPage(){
 const params=useParams<{id:string}>();
 const [item,setItem]=useState<Business|null>(null);const [loading,setLoading]=useState(true);const [error,setError]=useState("");
 useEffect(()=>onSnapshot(doc(db,"businesses",params.id),s=>{const data=s.data();const expiry=data?.expiresAt?.toMillis?.() ?? (typeof data?.expiresAt?.seconds==="number" ? data.expiresAt.seconds*1000 : 0);if(s.exists()&&data.status==="live"&&expiry>Date.now())setItem(data as Business);else setItem(null);setLoading(false);},e=>{console.error(e);setError("जानकारी लोड नहीं हुई।");setLoading(false);}),[params.id]);
 if(loading)return <main className="register-page"><div className="register-card">लोड हो रहा है…</div></main>;
 if(!item)return <main className="register-page"><div className="register-card"><a className="register-back" href="/"><ArrowLeft size={17}/> होम</a><h1>बिज़नेस उपलब्ध नहीं है</h1><p>{error||"यह लिस्टिंग LIVE नहीं है या हटाई जा चुकी है।"}</p></div></main>;
 const phone=(item.whatsapp||item.mobile||"").replace(/\D/g,"");
 return <main className="register-page"><div className="register-wrap"><a className="register-back" href="/"><ArrowLeft size={17}/> ZARA SMART</a><article className="register-card public-business-card">
 <div className="public-business-mark"><Store size={34}/></div><span className="section-kicker">VERIFIED LIVE BUSINESS</span><h1>{item.businessName}</h1><p className="public-business-category">{item.category}</p>
 <div className="public-business-info"><p><MapPin size={17}/>{item.address}</p>{item.hours&&<p><Clock3 size={17}/>{item.hours}</p>}<p><Phone size={17}/>{item.mobile}</p></div>
 {(item.about||item.description)&&<section><h2>हमारे बारे में</h2><p>{item.about||item.description}</p></section>}
 <div className="public-business-actions"><a href={"tel:"+item.mobile}><Phone size={17}/> कॉल करें</a>{phone&&<a href={"https://wa.me/"+phone} target="_blank" rel="noreferrer"><MessageCircle size={17}/> WhatsApp</a>}</div>
 <div className="public-business-links">{item.website&&<a href={item.website} target="_blank" rel="noreferrer">वेबसाइट</a>}{item.facebook&&<a href={item.facebook} target="_blank" rel="noreferrer">Facebook</a>}</div>
 </article></div></main>;
}
