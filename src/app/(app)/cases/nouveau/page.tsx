import Link from "next/link";
import { requireAccess } from "@/lib/auth";
import PageHeader from "@/components/layout/page-header";
import NewCaseFormLive from "@/features/reclamations/components/new-case-form-live";

export default async function NewCasePage() {
  await requireAccess("/cases");
  return (
    <>
      <PageHeader
        title={
          <nav aria-label="Fil d'Ariane" className="text-sm text-muted">
            <Link href="/" className="hover:text-brand">
              Accueil
            </Link>
            <span className="mx-2 text-subtle">/</span>
            <Link href="/cases" className="hover:text-brand">
              Cases
            </Link>
            <span className="mx-2 text-subtle">/</span>
            <span aria-current="page" className="text-ink">
              Nouveau case
            </span>
          </nav>
        }
      />
      <NewCaseFormLive />
    </>
  );
}
