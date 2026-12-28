"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { AdviceHistoryIcon, BulbIcon, MicLineIcon } from "@/components/icons";
import { Dropdown, DropdownItem } from "@/components/ui/dropdown";
import { cn } from "@/lib/utils";
import { toast } from "@/stores/toast-store";
import { FALLBACK_REPLY, type AdvisorScript } from "./data";

export const ADVISOR_INPUT_ID = "advisor-input";

interface Exchange {
  id: number;
  question: string;
  reply: string;
}

/** Conseiller AI : propositions d'actions, demande détectée et questions libres. */
export default function AdvisorPanel({
  script,
  tallSuggestions = false,
  className,
}: {
  script: AdvisorScript;
  /** Cadre des propositions agrandi (colonnes étroites de la Vue 360° et des cases). */
  tallSuggestions?: boolean;
  className?: string;
}) {
  const [exchanges, setExchanges] = useState<Exchange[]>([]);
  const [draft, setDraft] = useState("");
  const lastRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    lastRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [exchanges]);

  const ask = (question: string) => {
    const reply = script.suggestions.find((s) => s.label === question)?.reply ?? FALLBACK_REPLY;
    setExchanges((list) => [...list, { id: list.length, question, reply }]);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const question = draft.trim();
    if (!question) return;
    ask(question);
    setDraft("");
  };

  return (
    <section aria-label={script.title} className={cn("flex min-h-0 flex-col rounded-panel bg-surface px-5 pb-5 pt-4", className)}>
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-bold text-ink">
          <BulbIcon className="size-5" />
          {script.title}
        </h2>
        <Dropdown
          triggerLabel="Historique des échanges"
          triggerClassName="grid h-7.5 w-8.5 place-items-center rounded-chip text-ink shadow-card transition-colors hover:bg-card"
          trigger={<AdviceHistoryIcon className="size-4" />}
          panelClassName="w-64"
        >
          {(close) =>
            exchanges.length === 0 ? (
              <p className="px-3 py-2 text-xs text-muted-soft">Aucun échange pour le moment.</p>
            ) : (
              <>
                {exchanges.map((x) => (
                  <p key={x.id} className="truncate px-3 py-1.5 text-xs text-muted">
                    {x.question}
                  </p>
                ))}
                <DropdownItem
                  tone="danger"
                  onSelect={() => {
                    setExchanges([]);
                    close();
                  }}
                >
                  Effacer les échanges
                </DropdownItem>
              </>
            )
          }
        </Dropdown>
      </div>

      <div
        className={cn(
          "mt-4 shrink-0 rounded-field border border-chip-border bg-card/70 px-4.5 pb-3.5 pt-3",
          tallSuggestions && "min-h-40",
        )}
      >
        <p className="text-xs text-muted">Propositions d&apos;actions</p>
        <div className="mt-3 flex flex-wrap gap-x-1.5 gap-y-2">
          {script.suggestions.map((s) => (
            <button
              key={s.label}
              type="button"
              onClick={() => ask(s.label)}
              className="h-8.5 rounded-chip-lg bg-gradient-cream px-3.5 text-xs text-ink shadow-card transition-colors hover:text-brand focus-visible:outline-2 focus-visible:outline-brand"
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 min-h-0 flex-1 overflow-y-auto px-1 text-xs leading-4.5 text-muted">
        {script.analysis && exchanges.length === 0 ? (
          <>
            <h3 className="font-bold">Demande identifiée</h3>
            <p className="mt-3">{script.analysis.request}</p>
            <h3 className="mt-3 font-bold">Informations pertinentes détectées</h3>
            <ul>
              {script.analysis.findings.map((f) => (
                <li key={f}>- {f}</li>
              ))}
            </ul>
          </>
        ) : null}
        <ul aria-live="polite" className="space-y-3">
          {exchanges.map((x, i) => (
            <li key={x.id} ref={i === exchanges.length - 1 ? lastRef : undefined} className="space-y-1.5">
              <p className="ml-auto w-fit max-w-[85%] rounded-field bg-brand-soft px-3 py-1.5 text-ink">{x.question}</p>
              <p className="w-fit max-w-[90%] rounded-field bg-card px-3 py-1.5 shadow-card">{x.reply}</p>
            </li>
          ))}
        </ul>
      </div>

      <form onSubmit={submit} className="mt-3 flex h-8.75 shrink-0 items-center rounded-pill bg-card pl-6 pr-4 shadow-field focus-within:ring-2 focus-within:ring-brand/40">
        <input
          id={ADVISOR_INPUT_ID}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={script.placeholder}
          aria-label={script.placeholder}
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent text-xs text-ink outline-none placeholder:text-subtle"
        />
        <button
          type="button"
          aria-label="Dicter la question"
          onClick={() => toast.info("La dictée vocale sera disponible avec le conseiller AI")}
          className="grid size-7 place-items-center rounded-full text-ink hover:bg-surface"
        >
          <MicLineIcon className="size-4.5" />
        </button>
      </form>
    </section>
  );
}
