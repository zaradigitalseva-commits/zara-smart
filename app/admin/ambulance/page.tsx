import AdminOperationsPage from "@/components/admin/AdminOperationsPage";

export default function Page() {
  return <AdminOperationsPage title="Ambulance Management" description="एम्बुलेंस वाहन, ड्राइवर और उपलब्धता का रिकॉर्ड मैनेज करें।" collectionName="ambulances" fields={[{"key":"vehicleNumber","label":"वाहन नंबर","required":true},{"key":"driverName","label":"ड्राइवर का नाम","required":true},{"key":"mobile","label":"मोबाइल नंबर","required":true},{"key":"area","label":"सेवा क्षेत्र","required":true},{"key":"note","label":"अतिरिक्त जानकारी","type":"textarea"}]} statuses={["available","on_trip","maintenance","inactive"]} createLabel="एम्बुलेंस जोड़ें" notice="यह वाहन/ड्राइवर का रिकॉर्ड है; GPS, कॉल सेंटर या लाइव डिस्पैच अभी जुड़ा नहीं है।" />;
}
