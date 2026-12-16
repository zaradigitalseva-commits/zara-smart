import AdminOperationsPage from "@/components/admin/AdminOperationsPage";

export default function Page() {
  return <AdminOperationsPage title="Photo Requests" description="फोटो अनुरोध दर्ज करें और समीक्षा की स्थिति अपडेट करें।" collectionName="photoRequests" fields={[{"key":"businessName","label":"बिज़नेस का नाम","required":true},{"key":"ownerName","label":"मालिक का नाम"},{"key":"photoUrl","label":"फोटो लिंक","type":"url"},{"key":"requestNote","label":"अनुरोध का विवरण","type":"textarea"}]} statuses={["pending","approved","rejected","completed"]} createLabel="नया फोटो अनुरोध" notice="यहाँ फोटो अनुरोध का रिकॉर्ड और उसकी स्थिति मैनेज होगी। फ़ाइल अपलोड सुविधा अभी शामिल नहीं है।" />;
}
