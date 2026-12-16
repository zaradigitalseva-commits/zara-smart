import AdminCollectionPage from "@/components/admin/AdminCollectionPage";

export default function Page() {
  return <AdminCollectionPage title="Complaints" description="ग्राहकों और मालिकों की शिकायतों की सूची।" collectionName="complaints" fields={["name","mobile","subject","message","status","createdAt"]} />;
}
