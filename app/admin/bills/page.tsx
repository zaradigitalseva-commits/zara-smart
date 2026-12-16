import AdminCollectionPage from "@/components/admin/AdminCollectionPage";

export default function Page() {
  return <AdminCollectionPage title="Customer Bills" description="ग्राहक बिल रिकॉर्ड की सूची।" collectionName="customerBills" fields={["customerName","businessName","billNumber","amount","status","createdAt"]} />;
}
