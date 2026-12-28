import { redirect } from "next/navigation";

export default function CashierOrdersRedirectPage() {
  redirect("/dashboard/cashier/requests?tab=orders");
}
