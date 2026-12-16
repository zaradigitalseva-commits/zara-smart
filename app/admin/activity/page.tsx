import AdminCollectionPage from "@/components/admin/AdminCollectionPage";

export default function Page() {
  return <AdminCollectionPage title="Admin Activity Log" description="Admin गतिविधियों के रिकॉर्ड की सूची।" collectionName="adminActivityLogs" fields={["adminEmail","action","target","createdAt"]} />;
}
