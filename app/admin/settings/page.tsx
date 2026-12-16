"use client";
import { useEffect,useState } from "react";
import { onAuthStateChanged,signInWithPopup,signOut,User } from "firebase/auth";
import { auth,googleProvider } from "@/lib/firebase";
import { ArrowLeft,ShieldCheck,LogIn,LogOut,LockKeyhole } from "lucide-react";
const ADMINS=["zaradigitalseva@gmail.com","ngogrant454@gmail.com"];
export default function AdminSettingsPage(){const [user,setUser]=useState<User|null>(null),[ready,setReady]=useState(false);const admin=!!user?.email&&ADMINS.includes(user.email.toLowerCase());useEffect(()=>onAuthStateChanged(auth,u=>{setUser(u);setReady(true)}),[]);
 if(!ready)return <main className="register-page"><div className="register-card">लोड हो रहा है…</div></main>;
 if(!user||!admin)return <main className="register-page"><section className="register-card"><h1>Super Admin Login</h1>{user?<><p>Access नहीं मिला: {user.email}</p><button className="register-submit" onClick={()=>signOut(auth)}>Logout</button></>:<button className="register-submit" onClick={()=>signInWithPopup(auth,googleProvider)}><LogIn size={17}/> Google Login</button>}</section></main>;
 return <main className="register-page"><div className="register-wrap"><a className="register-back" href="/admin"><ArrowLeft size={17}/> Admin Dashboard</a><section className="register-card"><div className="register-heading"><span className="register-icon"><ShieldCheck size={25}/></span><div><span className="section-kicker">SUPER ADMIN SECURITY</span><h1>Admin Settings</h1><p>अधिकृत Admin और प्लेटफॉर्म सुरक्षा जानकारी।</p></div></div><div className="register-account">{user.email}<button className="admin-logout" onClick={()=>signOut(auth)}><LogOut size={15}/> Logout</button></div>
 <div className="admin-notice-panel"><LockKeyhole size={20}/><div><strong>Super Admin access</strong><p>इस समय केवल नीचे दिए गए Google अकाउंट को Admin अधिकार हैं।</p><p>• zaradigitalseva@gmail.com</p><p>• ngogrant454@gmail.com</p></div></div>
 <div className="admin-app-card"><strong>सुरक्षा नियम</strong><p>Admin अधिकार Firestore Rules और वेबसाइट के Admin पेज दोनों में सीमित हैं। किसी नए Admin को जोड़ने से पहले दोनों जगह अनुमति अपडेट और परीक्षण जरूरी है।</p></div>
 <div className="admin-app-card"><strong>भुगतान सेटिंग</strong><p>इस वेबसाइट में UPI, QR, UTR, payment gateway या receipt verification सुविधा नहीं है। मंज़ूरी और सदस्यता अवधि Admin नियंत्रित करता है।</p></div>
 <p className="register-note">सुरक्षा के कारण यह पेज सीधे Firebase Rules या login अनुमति में बदलाव नहीं करता।</p>
 </section></div></main>;
}