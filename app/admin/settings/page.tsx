"use client";
import { useEffect,useState } from "react";
import { onAuthStateChanged,signInWithPopup,signOut,User } from "firebase/auth";
import { doc,onSnapshot,setDoc,serverTimestamp } from "firebase/firestore";
import { auth,db,googleProvider } from "@/lib/firebase";
import { ArrowLeft,ShieldCheck,LogIn,LogOut,Save,Settings,Users,CalendarClock,Bell,Globe } from "lucide-react";
const ADMINS=["zaradigitalseva@gmail.com","ngogrant454@gmail.com"];
const settingsRef=doc(db,"platformSettings","main");
type SettingsData={platformName:string;registrationOpen:boolean;maintenanceMode:boolean;defaultSubscriptionDays:number;expiryWarningDays:number};
const defaults:SettingsData={platformName:"ZARA SMART",registrationOpen:true,maintenanceMode:false,defaultSubscriptionDays:30,expiryWarningDays:2};
export default function AdminSettingsPage(){
 const [user,setUser]=useState<User|null>(null),[ready,setReady]=useState(false),[data,setData]=useState<SettingsData>(defaults),[loaded,setLoaded]=useState(false),[busy,setBusy]=useState(false),[notice,setNotice]=useState("");
 const admin=!!user?.email&&ADMINS.includes(user.email.toLowerCase());
 useEffect(()=>onAuthStateChanged(auth,u=>{setUser(u);setReady(true)}),[]);
 useEffect(()=>{if(!admin)return;return onSnapshot(settingsRef,s=>{setData({...defaults,...(s.exists()?s.data():{})} as SettingsData);setLoaded(true);},e=>{console.error(e);setNotice("सेटिंग नहीं पढ़ी जा सकीं। Firestore Rules प्रकाशित करें।");setLoaded(true);});},[admin]);
 const save=async()=>{if(!admin)return;setBusy(true);setNotice("");try{await setDoc(settingsRef,{...data,updatedAt:serverTimestamp(),updatedBy:user?.email||""},{merge:true});setNotice("सेटिंग सफलतापूर्वक सेव हो गई।");}catch(e){console.error(e);setNotice("सेटिंग सेव नहीं हुई। Firestore Rules जाँचें।");}finally{setBusy(false);}};
 const change=(key:keyof SettingsData,value:string|number|boolean)=>setData(p=>({...p,[key]:value}));
 if(!ready)return <main className="register-page"><div className="register-card">लोड हो रहा है…</div></main>;
 if(!user||!admin)return <main className="register-page"><section className="register-card"><h1>Super Admin Login</h1>{user?<><p>Access नहीं मिला: {user.email}</p><button className="register-submit" onClick={()=>signOut(auth)}>Logout</button></>:<button className="register-submit" onClick={()=>signInWithPopup(auth,googleProvider)}><LogIn size={17}/> Google Login</button>}</section></main>;
 return <main className="register-page"><div className="register-wrap"><a className="register-back" href="/admin"><ArrowLeft size={17}/> Admin Dashboard</a><section className="register-card">
 <div className="register-heading"><span className="register-icon"><ShieldCheck size={25}/></span><div><span className="section-kicker">SUPER ADMIN SECURITY</span><h1>Admin Settings</h1><p>प्लेटफॉर्म, रजिस्ट्रेशन और सदस्यता सेटिंग नियंत्रित करें।</p></div></div>
 <div className="register-account">{user.email}<button className="admin-logout" onClick={()=>signOut(auth)}><LogOut size={15}/> Logout</button></div>
 <div className="admin-app-card"><div className="admin-app-head"><strong><Users size={18}/> अधिकृत Admin</strong><span className="admin-app-status approved">2 Admin</span></div><p>• zaradigitalseva@gmail.com</p><p>• ngogrant454@gmail.com</p><p className="register-note">Admin सूची अभी सुरक्षा कारणों से स्थिर है। किसी नए Admin को जोड़ने के लिए वेबसाइट कोड और Firestore Rules दोनों अपडेट करने होंगे।</p></div>
 {!loaded?<div className="admin-empty">सेटिंग लोड हो रही है…</div>:<>
 <div className="admin-app-card"><strong><Globe size={18}/> प्लेटफॉर्म सेटिंग</strong><div className="register-fields">
 <label>वेबसाइट का नाम<input value={data.platformName} maxLength={60} onChange={e=>change("platformName",e.target.value)}/></label>
 </div><label className="admin-setting-toggle"><input type="checkbox" checked={data.maintenanceMode} onChange={e=>change("maintenanceMode",e.target.checked)}/> वेबसाइट Maintenance Mode में रखें</label><p className="register-note">Maintenance Mode फिलहाल केवल सेटिंग में सेव होगा; सार्वजनिक पेजों पर रोक अभी लागू नहीं है।</p></div>
 <div className="admin-app-card"><strong><Settings size={18}/> रजिस्ट्रेशन नियंत्रण</strong><label className="admin-setting-toggle"><input type="checkbox" checked={data.registrationOpen} onChange={e=>change("registrationOpen",e.target.checked)}/> नए बिज़नेस रजिस्ट्रेशन चालू रखें</label><p className="register-note">बंद करने पर नया आवेदन जमा नहीं होगा।</p></div>
 <div className="admin-app-card"><strong><CalendarClock size={18}/> सदस्यता अवधि</strong><div className="register-fields">
 <label>नए LIVE बिज़नेस की अवधि (दिन)<input type="number" min="1" max="3650" value={data.defaultSubscriptionDays} onChange={e=>change("defaultSubscriptionDays",Math.max(1,Math.min(3650,Number(e.target.value)||1)))}/></label>
 <label>Expiry से पहले चेतावनी (दिन)<input type="number" min="0" max="30" value={data.expiryWarningDays} onChange={e=>change("expiryWarningDays",Math.max(0,Math.min(30,Number(e.target.value)||0)))}/></label>
 </div><p className="register-note">नई मंज़ूरियों में अवधि लागू होगी। पुराने LIVE बिज़नेस की expiry नहीं बदलेगी। चेतावनी की संख्या सेव होती है; स्वचालित सूचना अभी सक्रिय नहीं है।</p></div>
 <div className="admin-app-card"><strong><Bell size={18}/> सूचना और भुगतान</strong><p>इस पैनल में अभी वास्तविक Push, SMS या WhatsApp डिलीवरी नहीं है। UPI, QR, UTR, Payment Gateway या रसीद सत्यापन भी शामिल नहीं है।</p></div>
 <button className="register-submit" disabled={busy} onClick={save}><Save size={17}/>{busy?"सेव हो रहा है…":"सभी सेटिंग सेव करें"}</button>
 </>}
 {notice&&<div className="register-notice" role="status">{notice}</div>}
 <p className="register-note">सेटिंग Firestore के platformSettings/main रिकॉर्ड में सेव होती हैं। बदलाव केवल अधिकृत Super Admin कर सकता है।</p>
 </section></div></main>;
}
