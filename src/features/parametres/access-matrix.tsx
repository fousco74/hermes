import { CheckFillIcon } from "@/components/icons";
import { FOOTER_NAV, MAIN_NAV } from "@/components/layout/navigation";
import { Card } from "@/components/ui/panel";
import { canAccess, ROLE_LABELS, type Role } from "@/lib/roles";

const ROLES = Object.keys(ROLE_LABELS) as Role[];

/** Accès par rôle, en lecture seule : reflète les règles réellement appliquées (`PAGE_ROLES`). */
export default function AccessMatrix() {
  return (
    <Card aria-label="Accès par rôle" className="min-w-0 p-4 sm:p-6">
      <h2 className="text-sm font-bold text-ink">Accès par rôle</h2>
      <p className="mt-1 text-xs text-muted-soft">Pages ouvertes à chaque profil, en lecture seule.</p>
      <div className="relative mt-4 overflow-x-auto">
        <table className="w-full min-w-120 text-xs">
          <thead>
            <tr className="border-b border-line text-ink">
              <th className="py-2.5 pr-2 text-left">Page</th>
              {ROLES.map((role) => (
                <th key={role} className="px-2 py-2.5">{ROLE_LABELS[role]}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[...MAIN_NAV, ...FOOTER_NAV].map(({ href, label, icon: Icon }) => (
              <tr key={href} className="border-b border-line last:border-b-0">
                <th scope="row" className="py-2.5 pr-2 text-left font-normal text-muted">
                  <span className="flex items-center gap-2">
                    <Icon aria-hidden="true" className="size-4.5 shrink-0" />
                    {label}
                  </span>
                </th>
                {ROLES.map((role) => (
                  <td key={role} className="px-2 py-2.5 text-center">
                    {canAccess(role, href) ? (
                      <>
                        <CheckFillIcon aria-hidden="true" className="mx-auto size-4.5 text-success" />
                        <span className="sr-only">Oui</span>
                      </>
                    ) : (
                      <span className="text-subtle">
                        <span aria-hidden="true">—</span>
                        <span className="sr-only">Non</span>
                      </span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
