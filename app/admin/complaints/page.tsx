import AdminOperationsPage from "@/components/admin/AdminOperationsPage";

export default function Page() {
  return <AdminOperationsPage title="Complaints" description="ग्राहक या बिज़नेस की शिकायत दर्ज करें और समाधान स्थिति ट्रैक करें।" collectionName="complaints" fields={[{"key":"name","label":"शिकायतकर्ता का नाम","required":true},{"key":"mobile","label":"मोबाइल नंबर"},{"key":"subject","label":"शिकायत का विषय","required":true},{"key":"message","label":"शिकायत का विवरण","type":"textarea","required":true}]} statuses={["new","in_review","resolved","rejected"]} createLabel="शिकायत दर्ज करें" notice="शिकायत यहाँ दर्ज और ट्रैक होगी; शिकायतकर्ता को अपने-आप SMS/WhatsApp नहीं भेजा जाता।" />;
}
