import { redirect } from "next/navigation";

export default function CashierBookingsRedirectPage() {
  redirect("/dashboard/cashier/requests?tab=services");
}
