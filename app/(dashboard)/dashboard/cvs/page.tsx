import { redirect } from "next/navigation";

/** The list is the dashboard. This keeps old links and emails working. */
export default function CVsPage() {
  redirect("/dashboard");
}
