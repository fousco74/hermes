import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import Header from "@/components/layout/header";
import Sidebar from "@/components/layout/sidebar";

export default async function AppLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const session = await getSession();
  if (!session) redirect("/login");

  return (
    <div className="flex min-h-screen bg-page">
      <Sidebar role={session.role} />
      <div className="min-w-0 flex-1 px-4.5">
        <Header role={session.role} userName={session.name} />
        <main className="pb-6 pt-5">{children}</main>
      </div>
    </div>
  );
}
