import { redirect } from "next/navigation";
export default function LegacyNewUserRedirect() { redirect("/admin/accounts/clients/new"); }
