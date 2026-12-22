import ActorProfileView from "@/components/ActorProfileView";

export default function AdminProfilePage() {
  return (
    <ActorProfileView
      overrideBackHref="/dashboard/admin"
      overrideBackLabel="Beranda Pemilik"
    />
  );
}
