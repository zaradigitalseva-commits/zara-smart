import AdminOperationsPage from "@/components/admin/AdminOperationsPage";

export default function Page() {
  return <AdminOperationsPage title="Customer Bills" description="ग्राहक के बिल रिकॉर्ड बनाएँ और भुगतान स्थिति अपडेट करें।" collectionName="customerBills" fields={[{"key":"billNumber","label":"बिल नंबर","required":true},{"key":"customerName","label":"ग्राहक का नाम","required":true},{"key":"mobile","label":"मोबाइल नंबर"},{"key":"businessName","label":"बिज़नेस का नाम","required":true},{"key":"amount","label":"रकम (₹)","type":"number","required":true},{"key":"billNote","label":"बिल विवरण","type":"textarea"}]} statuses={["unpaid","paid","cancelled"]} createLabel="नया बिल रिकॉर्ड" notice="यह Admin द्वारा दर्ज बिल रिकॉर्ड है; इससे अपने-आप ग्राहक को बिल भेजा या भुगतान वसूला नहीं जाता।" />;
}
