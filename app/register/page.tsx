"use client";

import { useEffect, useState, ChangeEvent, FormEvent } from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { ArrowLeft, ImagePlus, Store, ShieldCheck } from "lucide-react";

const categories = [
  "दुकानें", "होटल और रेस्टोरेंट", "स्थानीय सेवाएँ", "अस्पताल और डॉक्टर",
  "एम्बुलेंस", "मेडिकल", "प्रॉपर्टी", "वाहन सेवाएँ", "शिक्षा और किताबें",
  "खरीदारी", "खाना और कैटरिंग", "स्वास्थ्य सेवाएँ", "अन्य"
];

export default function RegisterBusiness() {
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);
  const [businessName, setBusinessName] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [mobile, setMobile] = useState("");
  const [address, setAddress] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [logo, setLogo] = useState<File | null>(null);
  const [banner, setBanner] = useState<File | null>(null);
  const [notice, setNotice] = useState("");\n  const [categoryOptions, setCategoryOptions] = useState<string[]>(defaultCategories);

  useEffect(() => onAuthStateChanged(auth, current => {
    setUser(current);
    setChecking(false);
  }), []);

  useEffect(() => {\n    const q = query(collection(db, "categories"), where("active", "==", true));\n    return onSnapshot(q, snapshot => {\n      if (!snapshot.empty) {\n        const names = snapshot.docs.map(doc => String(doc.data().name || "")).filter(Boolean);\n        setCategoryOptions(names);\n      }\n    }, () => setCategoryOptions(defaultCategories));\n  }, []);\n\n  const chooseImage = (setter: (file: File | null) => void) => (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null;
    if (file && !file.type.startsWith("image/")) {
      setNotice("कृपया केवल इमेज फ़ाइल चुनें।");
      setter(null);
      return;
    }
    if (file && file.size > 5 * 1024 * 1024) {
      setNotice("इमेज का आकार 5 MB से कम रखें।");
      setter(null);
      return;
    }
    setNotice("");
    setter(file);
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotice("फॉर्म का डिज़ाइन तैयार है, लेकिन अभी सुरक्षित Firebase रजिस्ट्रेशन कनेक्शन चालू नहीं है। आपका फॉर्म जमा नहीं हुआ है। कनेक्शन और Admin approval प्रक्रिया पूरी होने के बाद ही सबमिट चालू होगा।");
  };

  if (checking) return <main className="register-page"><div className="register-card">लोड हो रहा है…</div></main>;
  if (!user) return <main className="register-page"><div className="register-card"><h1>Google Login ज़रूरी है</h1><p>बिज़नेस रजिस्ट्रेशन फॉर्म खोलने के लिए पहले Google Login करें।</p><a className="register-back" href="/">होम पर वापस जाएँ</a></div></main>;

  return (
    <main className="register-page">
      <div className="register-wrap">
        <a className="register-back" href="/"><ArrowLeft size={17}/> होम पर वापस जाएँ</a>
        <div className="register-card">
          <div className="register-heading"><span className="register-icon"><Store size={25}/></span><div><span className="section-kicker">ZARA SMART BUSINESS</span><h1>बिज़नेस रजिस्टर करें</h1><p>अपनी दुकान, सर्विस या सुविधा की जानकारी भरें।</p></div></div>
          <div className="register-account"><ShieldCheck size={17}/> Google Login सफल — अब अपनी बिज़नेस जानकारी भरें।</div>
          <form onSubmit={submit}>
            <div className="register-fields">
              <label>दुकान / बिज़नेस / सर्विस का नाम *<input required value={businessName} onChange={e=>setBusinessName(e.target.value)} placeholder="जैसे: राजेश जनरल स्टोर"/></label>
              <label>मालिक का पूरा नाम *<input required value={ownerName} onChange={e=>setOwnerName(e.target.value)} placeholder="मालिक का नाम"/></label>
              <label>मोबाइल नंबर *<input required type="tel" inputMode="numeric" pattern="[0-9]{10}" maxLength={10} value={mobile} onChange={e=>setMobile(e.target.value.replace(/\\D/g,"").slice(0,10))} placeholder="10 अंकों का मोबाइल नंबर"/></label>
              <label>कैटेगरी *<select required value={category} onChange={e=>setCategory(e.target.value)}><option value="">कैटेगरी चुनें</option>{categoryOptions.map(item=><option key={item}>{item}</option>)}</select></label>
              <label className="register-full">पूरा पता *<textarea required rows={3} value={address} onChange={e=>setAddress(e.target.value)} placeholder="दुकान / सर्विस का पूरा पता, एरिया और शहर"/></label>
              <label className="register-full">बिज़नेस के बारे में जानकारी<textarea rows={3} value={description} onChange={e=>setDescription(e.target.value)} placeholder="आप क्या सामान बेचते हैं या कौन-सी सेवा देते हैं?"/></label>
            </div>
            <div className="register-upload-grid">
              <label className="register-upload"><ImagePlus size={22}/><strong>बिज़नेस लोगो</strong><span>{logo?.name || "लोगो इमेज चुनें (वैकल्पिक)"}</span><input type="file" accept="image/*" onChange={chooseImage(setLogo)}/></label>
              <label className="register-upload"><ImagePlus size={22}/><strong>बैनर इमेज</strong><span>{banner?.name || "बैनर इमेज चुनें (वैकल्पिक)"}</span><input type="file" accept="image/*" onChange={chooseImage(setBanner)}/></label>
            </div>
            <p className="register-note">लोगो और बैनर अभी केवल इस फॉर्म में चुने जा सकते हैं; सर्वर पर अपलोड नहीं होते।</p>
            <button className="register-submit" type="submit">रजिस्ट्रेशन जमा करें <ArrowLeft size={17}/></button>
          </form>
          {notice && <div className="register-notice" role="status">{notice}</div>}
          <p className="register-foot">Admin की जाँच और मंज़ूरी के बाद ही बिज़नेस LIVE होगा।</p>
        </div>
      </div>
    </main>
  );
}
