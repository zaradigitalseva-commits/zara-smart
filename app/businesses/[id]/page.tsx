"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { ArrowLeft, Clock3, Facebook, Globe, MapPin, Phone, Store } from "lucide-react";

type Business = {
  businessName?: string; ownerName?: string; category?: string; address?: string;
  mobile?: string; description?: string; about?: string; whatsapp?: string;
  hours?: string; website?: string; facebook?: string; status?: string; expiresAt?: any;
};

export default function BusinessProfilePage() {
  const params = useParams<{ id: string }>();
  const [business, setBusiness] = useState<Business | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!params?.id) return;
    return onSnapshot(doc(db, "businesses", params.id), snapshot => {
      if (!snapshot.exists()) {
        setBusiness(null);
        setError("यह बिज़नेस उपलब्ध नहीं है।");
      } else {
        const data = snapshot.data() as Business;
        const expiry = data.expiresAt?.toMillis?.() ?? 0;
        if (data.status !== "live" || expiry <= Date.now()) {
          setBusiness(null);
          setError("इस बिज़नेस की LIVE अवधि समाप्त हो गई है।");
        } else {
          setBusiness(data);
          setError("");
        }
      }
      setLoading(false);
    }, err => {
      console.error(err);
      setError("प्रोफाइल अभी लोड नहीं हो सकी।");
      setLoading(false);
    });
  }, [params?.id]);

  const phone = business?.mobile?.replace(/\D/g, "") || "";
  const whatsapp = business?.whatsapp?.replace(/\D/g, "") || phone;
  const website = business?.website ? (business.website.startsWith("http") ? business.website : "https://" + business.website) : "";

  return <main className="register-page"><div className="register-wrap">
    <a className="register-back" href="/businesses"><ArrowLeft size={17}/> सभी बिज़नेस</a>
    <section className="register-card">
      {loading ? <div className="admin-empty">प्रोफाइल लोड हो रही है…</div> :
      error ? <div className="register-notice">{error}</div> :
      business ? <>
        <div className="register-heading"><span className="register-icon"><Store size={25}/></span><div>
          <span className="section-kicker">ZARA SMART · LIVE BUSINESS</span>
          <h1>{business.businessName || "बिज़नेस"}</h1>
          <p>{business.category || "स्थानीय बिज़नेस"}</p>
        </div></div>
        {business.description && <p>{business.description}</p>}
        {business.about && <div className="admin-notice-panel"><div><strong>हमारे बारे में</strong><p>{business.about}</p></div></div>}
        <div className="admin-app-details">
          {business.address && <p><MapPin size={16}/> {business.address}</p>}
          {business.hours && <p><Clock3 size={16}/> समय: {business.hours}</p>}
          {business.ownerName && <p>मालिक: {business.ownerName}</p>}
        </div>
        <div className="admin-app-actions">
          {phone && <a href={"tel:" + phone}><Phone size={16}/> कॉल करें</a>}
          {whatsapp && <a href={"https://wa.me/91" + whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp</a>}
          {website && <a href={website} target="_blank" rel="noopener noreferrer"><Globe size={16}/> वेबसाइट</a>}
          {business.facebook && <a href={business.facebook.startsWith("http") ? business.facebook : "https://" + business.facebook} target="_blank" rel="noopener noreferrer"><Facebook size={16}/> Facebook</a>}
        </div>
      </> : null}
    </section>
  </div></main>;
}
