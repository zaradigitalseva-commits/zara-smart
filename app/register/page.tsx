"use client";

import { useEffect, useState, FormEvent } from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import { addDoc, collection, doc, getDoc, onSnapshot, query, serverTimestamp, where } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { ArrowLeft, Store, ShieldCheck } from "lucide-react";

export default function RegisterBusiness() {
  const [user,setUser] = useState<User|null>(null);
  const [checking,setChecking] = useState(true);
  const [businessName,setBusinessName] = useState("");
  const [ownerName,setOwnerName] = useState("");
  const [mobile,setMobile] = useState("");
  const [address,setAddress] = useState("");
  const [category,setCategory] = useState("");
  const [description,setDescription] = useState("");
  const [notice,setNotice] = useState("");
  const [categoryOptions,setCategoryOptions] = useState<string[]>([]);
  const [categoriesLoading,setCategoriesLoading] = useState(true);
  const [busy,setBusy] = useState(false);
  const [whatsappUrl,setWhatsappUrl] = useState("");

  useEffect(()=>onAuthStateChanged(auth,current=>{setUser(current);setChecking(false);}),[]);
  useEffect(()=>{
    const q=query(collection(db,"categories"),where("active","==",true));
    return onSnapshot(q,snapshot=>{
      setCategoryOptions(snapshot.docs.map(item=>String(item.data().name||"")).filter(Boolean).sort((a,b)=>a.localeCompare(b,"hi")));
      setCategoriesLoading(false);
    },error=>{
      console.error("Category list failed",error);
      setCategoryOptions([]);
      setCategoriesLoading(false);
      setNotice("कैटेगरी सूची लोड नहीं हुई। Admin से Firestore Rules और कैटेगरी सेटिंग जाँचने को कहें।");
    });
  },[]);

  const submit=async(event:FormEvent<HTMLFormElement>)=>{
    event.preventDefault();
    if(!user){setNotice("पहले Google Login करें।");return;}
    setBusy(true);setNotice("");
    try{
      const ref=await addDoc(collection(db,"businessApplications"),{
        businessName:businessName.trim(),ownerName:ownerName.trim(),mobile:mobile.trim(),
        address:address.trim(),category,description:description.trim(),
        ownerUid:user.uid,ownerEmail:user.email||"",status:"pending",
        createdAt:serverTimestamp(),updatedAt:serverTimestamp()
      });
      const message=[
        "ZARA SMART - नया बिज़नेस रजिस्ट्रेशन",
        "बिज़नेस: "+businessName.trim(),"मालिक: "+ownerName.trim(),
        "मोबाइल: "+mobile.trim(),"कैटेगरी: "+category,
        "पता: "+address.trim(),"आवेदन ID: "+ref.id,
        "स्थिति: Admin मंज़ूरी बाकी"
      ].join("\n");
      const waUrl="https://wa.me/9112170192?text="+encodeURIComponent(message);
      setWhatsappUrl(waUrl);
      setNotice("रजिस्ट्रेशन सफलतापूर्वक जमा हो गया। Admin की मंज़ूरी बाकी है। अगर WhatsApp अपने-आप न खुले, नीचे दिए बटन को दबाएँ।");
      const waWindow=window.open(waUrl,"_blank");
      if(waWindow) waWindow.opener=null;
      setBusinessName("");setOwnerName("");setMobile("");setAddress("");setCategory("");setDescription("");
    }catch(error){
      console.error("Business registration failed",error);
      setNotice("रजिस्ट्रेशन जमा नहीं हुआ। Firebase Firestore Rules प्रकाशित हैं या नहीं, जाँचें।");
    }finally{setBusy(false);}
  };

  if(checking)return <main className="register-page"><div className="register-card">लोड हो रहा है…</div></main>;
  if(!user)return <main className="register-page"><div className="register-card"><h1>Google Login ज़रूरी है</h1><p>बिज़नेस रजिस्ट्रेशन के लिए पहले Google Login करें।</p><a className="register-back" href="/">होम पर वापस जाएँ</a></div></main>;

  return <main className="register-page"><div className="register-wrap">
    <a className="register-back" href="/"><ArrowLeft size={17}/> होम पर वापस जाएँ</a>
    <div className="register-card">
      <div className="register-heading"><span className="register-icon"><Store size={25}/></span><div><span className="section-kicker">ZARA SMART BUSINESS</span><h1>बिज़नेस रजिस्टर करें</h1><p>अपनी दुकान, सर्विस या सुविधा की जानकारी भरें।</p></div></div>
      <div className="register-account"><ShieldCheck size={17}/> Google Login सफल — {user.email}</div>
      <form onSubmit={submit}>
        <div className="register-fields">
          <label>दुकान / बिज़नेस / सर्विस का नाम *<input required value={businessName} onChange={e=>setBusinessName(e.target.value)} placeholder="जैसे: राजेश जनरल स्टोर"/></label>
          <label>मालिक का पूरा नाम *<input required value={ownerName} onChange={e=>setOwnerName(e.target.value)} placeholder="मालिक का नाम"/></label>
          <label>मोबाइल नंबर *<input required type="tel" inputMode="numeric" pattern="[0-9]{10}" maxLength={10} value={mobile} onChange={e=>setMobile(e.target.value.replace(/\D/g,"").slice(0,10))} placeholder="10 अंकों का मोबाइल नंबर"/></label>
          <label>कैटेगरी *<select required disabled={categoriesLoading||categoryOptions.length===0} value={category} onChange={e=>setCategory(e.target.value)}><option value="">{categoriesLoading?"कैटेगरी लोड हो रही है…":categoryOptions.length?"कैटेगरी चुनें":"अभी कोई सक्रिय कैटेगरी नहीं है"}</option>{categoryOptions.map(item=><option key={item} value={item}>{item}</option>)}</select></label>
          <label className="register-full">पूरा पता *<textarea required rows={3} value={address} onChange={e=>setAddress(e.target.value)} placeholder="दुकान / सर्विस का पूरा पता, एरिया और शहर"/></label>
          <label className="register-full">बिज़नेस के बारे में जानकारी<textarea rows={3} value={description} onChange={e=>setDescription(e.target.value)} placeholder="आप क्या सामान बेचते हैं या कौन-सी सेवा देते हैं?"/></label>
        </div>
        <p className="register-note">लोगो और बैनर फोटो जोड़ने की सुविधा अगले चरण में सुरक्षित अपलोड के साथ उपलब्ध होगी। अभी आवेदन बिना फोटो के जमा करें।</p>
        <button className="register-submit" type="submit" disabled={busy||categoriesLoading||categoryOptions.length===0}>{busy?"जमा हो रहा है…":"रजिस्ट्रेशन जमा करें"} <ArrowLeft size={17}/></button>
      </form>
      {notice&&<div className="register-notice" role="status">{notice}{whatsappUrl&&<p><a href={whatsappUrl} target="_blank" rel="noopener noreferrer">Admin को WhatsApp पर जानकारी भेजें</a></p>}</div>}
      <p className="register-foot">Admin की जाँच और मंज़ूरी के बाद ही बिज़नेस LIVE होगा।</p>
    </div>
  </div></main>;
}
