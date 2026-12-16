import AdminCollectionPage from "@/components/admin/AdminCollectionPage";

export default function Page() {
  return <AdminCollectionPage title="Photo Requests" description="फोटो अपलोड/अनुमति अनुरोधों की सूची।" collectionName="photoRequests" fields={["businessName","ownerName","photoUrl","status","createdAt"]} />;
}
