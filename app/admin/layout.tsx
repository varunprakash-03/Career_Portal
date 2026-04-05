import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import AdminShell from "./AdminShell";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session?.userId) {
    redirect("/login");
  }

  // Fetch the actual admin user so we can show a real name in the sidebar
  const adminUser = await prisma.adminUser.findUnique({
    where: { id: Number(session.userId) },
    select: { username: true, role: true },
  });

  return (
    <AdminShell username={adminUser?.username ?? "Admin"} role={adminUser?.role ?? "admin"}>
      {children}
    </AdminShell>
  );
}
