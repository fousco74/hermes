"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ActionChainsIcon,
  ArrowRightLongIcon,
  CloseCircleIcon,
  ContactIcon,
  CrossIcon,
  FlagIcon,
  FlowParallelIcon,
  FolderLineIcon,
  LicenseDraftIcon,
  UserIcon,
} from "@/components/icons";
import ClientSearch from "@/components/shared/client-search";
import { Button, buttonClasses } from "@/components/ui/button";
import { ChoiceGroup, type Choice } from "@/components/ui/choice-group";
import { Dropdown, DropdownItem } from "@/components/ui/dropdown";
import { Dropzone } from "@/components/ui/dropzone";
import { FieldError, FieldLabel, SelectField, TextArea, TextInput } from "@/components/ui/field";
import { Divider, FormSection, Panel } from "@/components/ui/panel";
import { StatusDot } from "@/components/ui/person-chip";
import { PRIORITY_META, PRIORITY_ORDER, type Priority } from "@/components/ui/priority";
import { SortableList } from "@/components/ui/sortable-list";
import { getJSON, sendJSON } from "@/lib/api";
import { useCaseDraftStore, type CaseDraft } from "@/stores/case-draft-store";
import { toast } from "@/stores/toast-store";
import type { ClientSummaryDTO, InteractionDTO, ReclamationDTO } from "@/types/api";
import {
  ASSIGNEE_ROLES,
  ATTACHMENT_ACCEPT,
  ATTACHMENT_MAX_BYTES,
  CASE_BASKETS,
  CASE_TYPES,
  DIRECTORY,
  QUALIFICATIONS,
  type AssigneeRole,
  type CaseType,
  type ProcessingMode,
} from "../new-case-data";

interface Assignee {
  id: string;
  name: string;
  online: boolean;
  role: AssigneeRole | "";
}

interface Attachment {
  id: string;
  file: File;
}

interface CaseFormValues {
  client: ClientSummaryDTO | null;
  interactionId: string;
  title: string;
  caseType: CaseType;
  priority: Priority;
  subjectId: string;
  categoryId: string;
  motifId: string;
  basketId: string;
  mode: ProcessingMode;
  assignees: Assignee[];
  description: string;
  attachments: Attachment[];
}

const EMPTY_VALUES: CaseFormValues = {
  client: null,
  interactionId: "",
  title: "",
  caseType: "reclamation",
  priority: "normale",
  subjectId: "",
  categoryId: "",
  motifId: "",
  basketId: "",
  mode: "individuel",
  assignees: [],
  description: "",
  attachments: [],
};

type FormErrors = Partial<Record<"client" | "title", string>>;

const PRIORITY_CHOICES: Choice<Priority>[] = PRIORITY_ORDER.map((p) => ({
  value: p,
  label: PRIORITY_META[p].label,
  textClass: PRIORITY_META[p].textClass,
  icon: <FlagIcon className="size-4 shrink-0" />,
}));

const MODE_CHOICES: Choice<ProcessingMode>[] = [
  { value: "individuel", label: "Individuel", icon: <UserIcon className="size-4 shrink-0" /> },
  { value: "sequentiel", label: "Séquentiel", icon: <ActionChainsIcon className="size-4 shrink-0" /> },
  { value: "parallele", label: "Parallèle", icon: <FlowParallelIcon className="size-4 shrink-0" /> },
];

const newId = () => Math.random().toString(36).slice(2);

function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} Ko`;
  return `${(bytes / 1024 / 1024).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} Mo`;
}

/** Canal enregistré sur le case, d'après l'interaction liée (« Appel » par défaut). */
function channelOf(interaction: InteractionDTO | undefined): string {
  if (!interaction) return "Appel";
  if (interaction.channel === "agence") return "Agence";
  if (interaction.channel === "appel-entrant" || interaction.channel === "appel-sortant") return "Appel";
  return "Chat";
}

/** Titre d'un groupe de choix (le groupe lui-même porte son `aria-label`). */
function GroupTitle({ children }: { children: string }) {
  return <p className="text-sm text-ink">{children}</p>;
}

export default function NewCaseFormLive() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [values, setValues] = useState<CaseFormValues>(EMPTY_VALUES);
  const [draftId, setDraftId] = useState<string>();
  const [errors, setErrors] = useState<FormErrors>({});
  const drafts = useCaseDraftStore((s) => s.drafts) as CaseDraft<CaseFormValues>[];
  const saveDraft = useCaseDraftStore((s) => s.save);
  const removeDraft = useCaseDraftStore((s) => s.remove);

  const update = <K extends keyof CaseFormValues>(key: K, value: CaseFormValues[K]) =>
    setValues((v) => ({ ...v, [key]: value }));

  const clientId = values.client?.id;
  const interactions = useQuery({
    queryKey: ["interactions", clientId],
    queryFn: () => getJSON<InteractionDTO[]>(`/api/interactions?clientId=${encodeURIComponent(clientId ?? "")}`),
    enabled: Boolean(clientId),
  });

  const subject = QUALIFICATIONS.find((s) => s.id === values.subjectId);
  const category = subject?.children?.find((c) => c.id === values.categoryId);

  const create = useMutation({
    mutationFn: (payload: { clientId: string; subject: string; description?: string; channel: string }) =>
      sendJSON<ReclamationDTO>("/api/reclamations", "POST", payload),
    onSuccess: (created) => {
      toast.success(`Case ${created.reference} créé`);
      if (draftId) removeDraft(draftId);
      queryClient.invalidateQueries({ queryKey: ["reclamations"] });
      queryClient.invalidateQueries({ queryKey: ["stats"] });
      router.push("/cases");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (!values.client) next.client = "Sélectionnez le client concerné.";
    if (values.title.trim().length < 3) next.title = "L'objet doit contenir au moins 3 caractères.";
    return next;
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (!values.client || Object.keys(found).length > 0) {
      toast.error("Complétez les champs obligatoires");
      return;
    }
    const linked = interactions.data?.find((i) => i.id === values.interactionId);
    create.mutate({
      clientId: values.client.id,
      subject: values.title.trim(),
      description: values.description.trim() || undefined,
      channel: channelOf(linked),
    });
  };

  const onSaveDraft = () => {
    const title = values.title.trim() || values.client?.name || "Case sans objet";
    setDraftId(saveDraft({ id: draftId, title, values }));
    toast.success("Brouillon enregistré pour cette session");
  };

  const loadDraft = (draft: CaseDraft<CaseFormValues>) => {
    setValues(draft.values);
    setDraftId(draft.id);
    setErrors({});
    toast.info("Brouillon chargé");
  };

  const addFiles = (files: File[]) => {
    const tooBig = files.filter((f) => f.size > ATTACHMENT_MAX_BYTES);
    const accepted = files.filter((f) => f.size <= ATTACHMENT_MAX_BYTES);
    if (tooBig.length) {
      toast.error(`${tooBig.map((f) => f.name).join(", ")} : 10 Mo maximum par fichier`);
    }
    if (accepted.length) {
      update("attachments", [...values.attachments, ...accepted.map((file) => ({ id: newId(), file }))]);
    }
  };

  const availableAgents = DIRECTORY.filter((a) => !values.assignees.some((x) => x.id === a.id));

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="mt-2.25 grid grid-cols-1 gap-x-4.25 gap-y-5.75 xl:grid-cols-[minmax(0,719fr)_minmax(0,575fr)]"
    >
      {/* Ligne de titre : alignée sur le panneau de gauche, comme dans la maquette. */}
      <div className="flex flex-wrap items-center justify-between gap-3 xl:pl-10.5">
        <h1 className="text-heading font-bold text-ink">Créer un case</h1>
        <div className="flex items-center gap-4.75">
          <Dropdown
            trigger={
              <>
                <LicenseDraftIcon className="size-3.75" />
                Brouillons{drafts.length ? ` (${drafts.length})` : ""}
              </>
            }
            triggerClassName={buttonClasses()}
            panelClassName="w-72"
          >
            {(close) =>
              drafts.length === 0 ? (
                <p className="px-3 py-2 text-sm text-muted">Aucun brouillon pour cette session.</p>
              ) : (
                drafts.map((d) => (
                  <DropdownItem
                    key={d.id}
                    selected={d.id === draftId}
                    onSelect={() => {
                      loadDraft(d);
                      close();
                    }}
                  >
                    <span className="min-w-0 flex-1 truncate">{d.title}</span>
                    <span className="text-xs font-normal text-subtle">{d.savedAt}</span>
                  </DropdownItem>
                ))
              )
            }
          </Dropdown>
          <Button variant="cancel" onClick={() => router.back()}>
            <CloseCircleIcon className="size-4.5" />
            Annuler
          </Button>
        </div>
      </div>
      <div aria-hidden="true" className="hidden xl:block" />

      {/* ------------------------- Paramètres du case ------------------------- */}
      <Panel className="min-w-0 px-3 pb-3 pt-4.5 sm:px-7.25 sm:pb-6">
        <h2 className="pl-3.5 text-base font-bold text-ink">Paramètres du case</h2>

        <div className="mt-2.75 space-y-3.75">
          <FormSection icon={<FolderLineIcon className="size-3.75" />} title="Détails du case">
            <div className="mt-2.75 grid grid-cols-1 gap-x-4 gap-y-4 md:grid-cols-2">
              <div>
                <FieldLabel htmlFor="case-client">Client</FieldLabel>
                <div className="mt-1.75">
                  {values.client ? (
                    <div className="flex h-8.75 items-center justify-between gap-2 rounded-field bg-brand-soft pl-3 pr-1">
                      <span className="truncate text-sm text-ink">
                        <span className="font-bold">{values.client.name}</span> · {values.client.phone}
                      </span>
                      <button
                        type="button"
                        aria-label="Changer de client"
                        onClick={() => setValues((v) => ({ ...v, client: null, interactionId: "" }))}
                        className="grid size-7 shrink-0 place-items-center rounded-full text-muted hover:bg-card"
                      >
                        <CrossIcon className="size-5" />
                      </button>
                    </div>
                  ) : (
                    <ClientSearch
                      id="case-client"
                      placeholder="Nom, téléphone, code client…"
                      onSelect={(client) => {
                        update("client", client);
                        setErrors((e) => ({ ...e, client: undefined }));
                      }}
                    />
                  )}
                </div>
                <FieldError id="case-client-error">{errors.client}</FieldError>
              </div>

              <div>
                <FieldLabel htmlFor="case-interaction" optional>
                  Interaction liée
                </FieldLabel>
                <SelectField
                  id="case-interaction"
                  className="mt-1.75 w-full"
                  disabled={!values.client}
                  value={values.interactionId}
                  onChange={(e) => update("interactionId", e.target.value)}
                >
                  <option value="">
                    {values.client ? "Sélectionner une interaction" : "Choisissez d'abord un client"}
                  </option>
                  {interactions.data?.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.title} · {i.dateLabel} {i.timeLabel}
                    </option>
                  ))}
                </SelectField>
              </div>

              <div className="md:col-span-2">
                <FieldLabel htmlFor="case-title">Objet du case</FieldLabel>
                <TextInput
                  id="case-title"
                  className="mt-1.75"
                  value={values.title}
                  maxLength={120}
                  placeholder="Ex. : Transfert Orange Money non reçu"
                  aria-invalid={errors.title ? true : undefined}
                  aria-describedby={errors.title ? "case-title-error" : undefined}
                  onChange={(e) => {
                    update("title", e.target.value);
                    if (errors.title) setErrors((er) => ({ ...er, title: undefined }));
                  }}
                />
                <FieldError id="case-title-error">{errors.title}</FieldError>
              </div>
            </div>

            <Divider className="mt-5.5" />

            <div className="mt-4.75 grid grid-cols-1 gap-x-2 gap-y-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
              <div>
                <GroupTitle>Type de case</GroupTitle>
                <ChoiceGroup
                  label="Type de case"
                  orientation="vertical"
                  size="md"
                  className="mt-3"
                  options={CASE_TYPES}
                  value={values.caseType}
                  onChange={(v) => update("caseType", v)}
                />
              </div>
              <div>
                <GroupTitle>Priorité</GroupTitle>
                <ChoiceGroup
                  label="Priorité"
                  className="mt-3"
                  options={PRIORITY_CHOICES}
                  value={values.priority}
                  onChange={(v) => update("priority", v)}
                />
              </div>
            </div>

            <Divider className="mt-5.5" />

            <p className="mt-4.75 text-sm text-ink">Qualification</p>
            <div className="mt-2.5 grid grid-cols-1 gap-3 md:grid-cols-3">
              <SelectField
                aria-label="Sujet"
                className="w-full"
                value={values.subjectId}
                onChange={(e) =>
                  setValues((v) => ({ ...v, subjectId: e.target.value, categoryId: "", motifId: "" }))
                }
              >
                <option value="">Sujet</option>
                {QUALIFICATIONS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </SelectField>
              <SelectField
                aria-label="Catégorie"
                className="w-full"
                disabled={!subject}
                value={values.categoryId}
                onChange={(e) => setValues((v) => ({ ...v, categoryId: e.target.value, motifId: "" }))}
              >
                <option value="">Catégorie</option>
                {subject?.children?.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </SelectField>
              <SelectField
                aria-label="Motif"
                className="w-full"
                disabled={!category}
                value={values.motifId}
                onChange={(e) => {
                  const motif = category?.children?.find((m) => m.id === e.target.value);
                  // Propose un objet à partir de la qualification si le conseiller n'en a pas saisi.
                  const suggested = !values.title.trim() && motif && subject;
                  setValues((v) => ({
                    ...v,
                    motifId: e.target.value,
                    title: suggested ? `${subject.label} : ${motif.label}` : v.title,
                  }));
                  if (suggested) setErrors((er) => ({ ...er, title: undefined }));
                }}
              >
                <option value="">Motif</option>
                {category?.children?.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </SelectField>
            </div>
          </FormSection>

          <FormSection icon={<ActionChainsIcon className="size-5" />} title="Acheminement">
            <SelectField
              aria-label="Corbeille de traitement"
              className="mt-4 w-full md:w-auto"
              value={values.basketId}
              onChange={(e) => update("basketId", e.target.value)}
            >
              <option value="">Sélectionner une corbeille</option>
              {CASE_BASKETS.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.label}
                </option>
              ))}
            </SelectField>

            <Divider className="mt-5.5" />

            <p className="mt-4.75 text-sm text-ink">
              Intervenants <span className="text-caption text-muted-soft">(Optionnel)</span>
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Dropdown
                align="start"
                panelClassName="w-72"
                triggerClassName={buttonClasses({ className: "pl-1.25" })}
                trigger={
                  <>
                    <span className="grid size-6.25 place-items-center rounded-full bg-card">
                      <ContactIcon className="size-3.75" />
                    </span>
                    Annuaire
                  </>
                }
              >
                {(close) =>
                  availableAgents.length === 0 ? (
                    <p className="px-3 py-2 text-sm text-muted">Tous les agents sont déjà ajoutés.</p>
                  ) : (
                    availableAgents.map((agent) => (
                      <DropdownItem
                        key={agent.id}
                        onSelect={() => {
                          update("assignees", [
                            ...values.assignees,
                            { id: agent.id, name: agent.name, online: agent.online, role: "" },
                          ]);
                          close();
                        }}
                      >
                        <StatusDot status={agent.online ? "online" : "offline"} />
                        <span className="min-w-0 flex-1 truncate">{agent.name}</span>
                        <span className="truncate text-xs text-subtle">{agent.team}</span>
                      </DropdownItem>
                    ))
                  )
                }
              </Dropdown>

              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-sm text-ink">Mode de traitement</span>
                <ChoiceGroup
                  label="Mode de traitement"
                  options={MODE_CHOICES}
                  value={values.mode}
                  onChange={(v) => update("mode", v)}
                />
              </div>
            </div>

            {values.assignees.length ? (
              <SortableList
                className="mt-3.25"
                items={values.assignees}
                getKey={(a) => a.id}
                getLabel={(a) => a.name}
                rowClassName="w-80 max-w-full"
                onReorder={(list) => update("assignees", list)}
                onRemove={(a) =>
                  update(
                    "assignees",
                    values.assignees.filter((x) => x.id !== a.id),
                  )
                }
                trailing={(a) => (
                  <SelectField
                    variant="alt"
                    aria-label={`Rôle de ${a.name}`}
                    value={a.role}
                    onChange={(e) =>
                      update(
                        "assignees",
                        values.assignees.map((x) =>
                          x.id === a.id ? { ...x, role: e.target.value as AssigneeRole | "" } : x,
                        ),
                      )
                    }
                  >
                    <option value="">Sélectionner un rôle</option>
                    {ASSIGNEE_ROLES.map((r) => (
                      <option key={r.value} value={r.value}>
                        {r.label}
                      </option>
                    ))}
                  </SelectField>
                )}
              />
            ) : (
              <p className="mt-3.25 text-sm text-subtle">
                Aucun intervenant : le case sera traité par la corbeille choisie.
              </p>
            )}
          </FormSection>
        </div>
      </Panel>

      {/* --------------------- Description et pièces jointes --------------------- */}
      <Panel className="flex min-w-0 flex-col px-3 pb-6 pt-4.5 sm:pb-13 sm:pl-7.5 sm:pr-6">
        <h2 className="pl-3 text-base font-bold text-ink">Description et pièces jointes</h2>

        <div className="mt-2.75">
          <FieldLabel htmlFor="case-description" optional className="pl-1">
            Description du problème
          </FieldLabel>
          <TextArea
            id="case-description"
            surface="card"
            rows={4}
            className="mt-1.75"
            placeholder="Contexte, éléments vérifiés, attente du client…"
            value={values.description}
            onChange={(e) => update("description", e.target.value)}
          />
        </div>

        <Dropzone
          className="mt-4"
          accept={ATTACHMENT_ACCEPT}
          buttonLabel="Importer des pièces jointes"
          hint="Glissez-déposez vos fichiers ou sélectionnez-les (10 Mo max. par fichier)."
          onFiles={addFiles}
        />

        {values.attachments.length ? (
          <SortableList
            className="mt-6 pl-1"
            items={values.attachments}
            getKey={(a) => a.id}
            getLabel={(a) => a.file.name}
            renderLabel={(a) => `${a.file.name} (${formatSize(a.file.size)})`}
            rowClassName="flex-1"
            onReorder={(list) => update("attachments", list)}
            onRemove={(a) =>
              update(
                "attachments",
                values.attachments.filter((x) => x.id !== a.id),
              )
            }
          />
        ) : null}

        <div className="mt-auto flex flex-wrap justify-center gap-4 pt-10">
          <Button variant="outline" size="lg" onClick={onSaveDraft}>
            Enregistrer comme brouillon
          </Button>
          <Button type="submit" variant="primary" size="lg" disabled={create.isPending}>
            {create.isPending ? "Création…" : "Créer le case"}
            <ArrowRightLongIcon className="size-4.5" />
          </Button>
        </div>
      </Panel>
    </form>
  );
}
