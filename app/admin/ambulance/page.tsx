import AdminCollectionPage from "@/components/admin/AdminCollectionPage";

export default function Page() {
  return <AdminCollectionPage title="Ambulance Management" description="एम्बुलेंस और ड्राइवर रिकॉर्ड की सूची।" collectionName="ambulances" fields={["vehicleNumber","driverName","mobile","area","status"]} />;
}
