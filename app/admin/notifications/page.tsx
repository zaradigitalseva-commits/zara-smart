import AdminCollectionPage from "@/components/admin/AdminCollectionPage";

export default function Page() {
  return <AdminCollectionPage title="Notifications" description="भेजी गई सूचनाओं और उनके रिकॉर्ड की सूची।" collectionName="notifications" fields={["title","message","recipient","status","createdAt"]} />;
}
