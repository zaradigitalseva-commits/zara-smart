import AdminOperationsPage from "@/components/admin/AdminOperationsPage";

export default function Page() {
  return <AdminOperationsPage title="Notifications" description="सूचना रिकॉर्ड बनाएँ और उनकी स्थिति ट्रैक करें।" collectionName="notifications" fields={[{"key":"title","label":"सूचना शीर्षक","required":true},{"key":"message","label":"सूचना संदेश","type":"textarea","required":true},{"key":"recipient","label":"प्राप्तकर्ता (ईमेल/यूज़र UID/सभी)","required":true}]} statuses={["draft","approved","sent","failed"]} createLabel="नई सूचना बनाएँ" notice="यह सूचना का रिकॉर्ड सेव करता है। Push notification, SMS या WhatsApp वास्तव में भेजने की सुविधा अभी जुड़ी नहीं है।" />;
}
