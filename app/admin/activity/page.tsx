import AdminOperationsPage from "@/components/admin/AdminOperationsPage";

export default function Page() {
  return <AdminOperationsPage title="Admin Activity Log" description="Admin के बनाए, बदले या हटाए गए रिकॉर्ड की गतिविधि लॉग देखें।" collectionName="adminActivityLogs" fields={[{"key":"adminEmail","label":"Admin ईमेल","required":true},{"key":"action","label":"गतिविधि","required":true},{"key":"target","label":"रिकॉर्ड ID / लक्ष्य"},{"key":"module","label":"मॉड्यूल"}]} statuses={["logged"]} createLabel="मैन्युअल लॉग जोड़ें" notice="अन्य Admin मॉड्यूल में किए गए बदलाव यहाँ अपने-आप लॉग होंगे।" />;
}
