import { requireAccess } from "@/lib/auth";
import AccessMatrix from "@/features/parametres/access-matrix";
import SettingsForm from "@/features/parametres/settings-form";

export default async function ParametresPage() {
  await requireAccess("/parametres");
  return (
    <div className="space-y-3.5">
      <SettingsForm />
      <AccessMatrix />
    </div>
  );
}
