import { requireAccess } from "@/lib/auth";
import LogsView from "@/features/logs/logs-view";

export default async function LogsPage() {
  const session = await requireAccess("/logs");
  return <LogsView userName={session.name} />;
}
