import ActorProfileView from "@/components/ActorProfileView";

export default function CashierProfilePage() {
  return (
    <ActorProfileView
      overrideBackHref="/dashboard/cashier"
      overrideBackLabel="Beranda Kasir"
    />
  );
}
