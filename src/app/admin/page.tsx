import { isAdmin } from "@/lib/adminAuth";
import { AdminApp } from "@/components/admin/AdminApp";
import { AdminLogin } from "@/components/admin/AdminLogin";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authed = await isAdmin();
  return authed ? <AdminApp /> : <AdminLogin />;
}
