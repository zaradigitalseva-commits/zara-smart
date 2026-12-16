"use client";
import { Suspense, useEffect,useMemo,useState } from "react";
import { collection,onSnapshot,query,where,Timestamp } from "firebase/firestore";
import { useSearchParams } from "next/navigation";
import { db } from "@/lib/firebase";
import { ArrowLeft,MapPin,Search,Store } from "lucide-react";
type Business={id:string;businessName:string;category:string;address:string;mobile:string;about?:string;status:string;};
function BusinessDirectoryContent(){
 const params=useSearchParams();const category=params.get("category")||"";
 const [items,setItems]=useState<Business[]>([]);const [term,setTerm]=useState("");const [loading,setLoading]=useState(true);
 useEffect(()=>onSnapshot(query(collection(db,"businesses"),where("status","==","live"),where("expiresAt",">",Timestamp.now())),s=>{setItems(s.docs.map(d=>({id:d.id,...d.data()} as Business)));setLoading(false);},e=>{console.error(e);setLoading(false);}),[]);
 const rows=useMemo(()=>items.filter(x=>(!category||x.category===category)&&[x.businessName,x.category,x.address,x.about||""].join(" ").toLowerCase().includes(term.toLowerCase())),[items,category,term]);
 return <main className="register-page"><div className="register-wrap"><a className="register-back" href="/"><ArrowLeft size={17}/> ZARA SMART Home</a><section className="register-card"><div className="register-heading"><span className="register-icon"><Store size={25}/></span><div><span className="section-kicker">LIVE BUSINESS DIRECTORY</span><h1>{category||"सभी LIVE बिज़नेस"}</h1><p>Admin द्वारा मंज़ूर और LIVE बिज़नेस की सूची।</p></div></div><div className="business-search"><Search size={18}/><input value={term} onChange={e=>setTerm(e.target.value)} placeholder="नाम, पता या सेवा खोजें…"/></div>{loading?<p className="empty-state">बिज़नेस लोड हो रहे हैं…</p>:rows.length===0?<p className="empty-state">इस कैटेगरी में अभी कोई LIVE बिज़नेस नहीं मिला।</p>:<div className="public-business-list">{rows.map(x=><a className="public-business-list-card" href={"/business/"+x.id} key={x.id}><span className="public-business-mark"><Store size={22}/></span><span><strong>{x.businessName}</strong><small>{x.category}</small><small><MapPin size={13}/>{x.address}</small></span><b>देखें ↗</b></a>)}</div>}</section></div></main>;
}

export default function BusinessDirectory(){
 return <Suspense fallback={<main className="register-page"><p className="empty-state">बिज़नेस लोड हो रहे हैं…</p></main>}><BusinessDirectoryContent /></Suspense>;
}
