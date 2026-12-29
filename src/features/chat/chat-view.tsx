"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import { normalizeText } from "@/lib/text";
import { getJSON, sendJSON } from "@/lib/api";
import { toast } from "@/stores/toast-store";
import { ChevronLeftIcon, SearchLineIcon, SendIcon, UserFocusIcon } from "@/components/icons";
import ChatContext from "./chat-context";
import type { ChatConversationDTO, ChatMessageDTO } from "@/types/api";

const QUICK_REPLIES = [
  "Bonjour, comment puis-je vous aider ?",
  "Je vérifie votre dossier, un instant s'il vous plaît.",
  "Pouvez-vous me confirmer votre numéro de ligne ?",
  "Votre demande est prise en compte. Merci de votre patience.",
];

export default function ChatView() {
  const [search, setSearch] = useState("");
  const threadRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();
  const [picked, setPicked] = useState<string | null>(null);
  const [draft, setDraft] = useState("");

  const { data: conversations = [] } = useQuery({
    queryKey: ["chat"],
    queryFn: () => getJSON<ChatConversationDTO[]>("/api/chat"),
  });

  const activeId = picked ?? conversations[0]?.clientId ?? null;
  const active = conversations.find((c) => c.clientId === activeId);

  const { data: messages = [] } = useQuery({
    queryKey: ["chat", activeId],
    queryFn: () => getJSON<ChatMessageDTO[]>(`/api/chat/${activeId}`),
    enabled: !!activeId,
  });

  // Le dernier message reste visible à l'ouverture d'un fil et après chaque envoi.
  useEffect(() => {
    threadRef.current?.scrollTo({ top: threadRef.current.scrollHeight });
  }, [activeId, messages.length]);

  const shown = conversations.filter((c) => normalizeText(`${c.clientName} ${c.lastMessage}`).includes(normalizeText(search)));

  const send = useMutation({
    mutationFn: (body: string) =>
      sendJSON<ChatMessageDTO>(`/api/chat/${activeId}`, "POST", { body }),
    onSuccess: () => {
      setDraft("");
      queryClient.invalidateQueries({ queryKey: ["chat", activeId] });
      queryClient.invalidateQueries({ queryKey: ["chat"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const body = draft.trim();
    if (!body || !activeId) return;
    send.mutate(body);
  };

  return (
    <section className="grid -mb-16 h-[calc(100dvh-10rem)] min-h-96 grid-cols-1 grid-rows-[minmax(0,1fr)] overflow-hidden rounded-panel bg-card shadow-card md:mb-0 md:h-[calc(100dvh-9.25rem)] md:grid-cols-[240px_minmax(0,1fr)] lg:grid-cols-[300px_minmax(0,1fr)] 2xl:grid-cols-[300px_minmax(0,1fr)_320px]">
      {/* Liste des conversations ; sur téléphone, elle laisse la place au fil une fois une conversation ouverte. */}
      <aside className={cn("min-h-0 flex-col border-black/5 md:flex md:border-r", picked ? "hidden" : "flex")}>
        <div className="border-b border-black/5 p-4">
          <h2 className="text-sm font-bold text-ink">Conversations</h2>
          <label className="mt-3 flex h-8.75 items-center gap-2 rounded-field bg-surface px-3 shadow-field focus-within:ring-2 focus-within:ring-brand/40 pointer-coarse:h-11">
            <SearchLineIcon aria-hidden="true" className="size-4 shrink-0 text-muted-soft" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher"
              aria-label="Rechercher une conversation"
              className="w-full min-w-0 bg-transparent text-sm text-ink outline-none placeholder:text-subtle"
            />
          </label>
        </div>
        <ul className="min-h-0 flex-1 overflow-y-auto">
          {shown.length === 0 ? (
            <li className="p-4 text-sm text-muted-soft">Aucune conversation.</li>
          ) : null}
          {shown.map((c) => (
            <li key={c.clientId}>
              <button
                type="button"
                onClick={() => setPicked(c.clientId)}
                className={cn(
                  "flex w-full items-center gap-3 border-b border-black/5 p-3 text-left transition-colors hover:bg-brand-soft",
                  c.clientId === activeId && "bg-brand-soft",
                )}
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand text-xs text-white">
                  {c.clientInitials}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold text-ink">{c.clientName}</span>
                  <span className="block truncate text-xs text-muted-soft">{c.lastMessage}</span>
                </span>
                <span className="shrink-0 text-micro text-muted-soft">{c.lastAtLabel}</span>
              </button>
            </li>
          ))}
        </ul>
      </aside>

      {/* Fil de discussion */}
      <div className={cn("min-h-0 min-w-0 flex-col md:flex", picked ? "flex" : "hidden")}>
        <div className="flex items-center gap-3 border-b border-black/5 p-4">
          <button
            type="button"
            aria-label="Retour aux conversations"
            onClick={() => setPicked(null)}
            className="-ml-2 grid size-10 shrink-0 place-items-center rounded-field text-ink hover:bg-surface md:hidden"
          >
            <ChevronLeftIcon className="size-5" />
          </button>
          {active ? (
            <>
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand text-xs text-white">
                {active.clientInitials}
              </span>
              <p className="min-w-0 flex-1 truncate text-sm font-bold text-ink">{active.clientName}</p>
              <Link
                href={`/vue-360/${active.clientId}`}
                className="inline-flex h-8.75 shrink-0 items-center gap-1.5 rounded-field px-3 text-xs text-brand shadow-card transition-colors hover:bg-brand-soft"
              >
                <UserFocusIcon className="size-4.5" />
                Vue 360°
              </Link>
            </>
          ) : (
            <p className="text-sm text-muted-soft">Sélectionne une conversation</p>
          )}
        </div>

        <div ref={threadRef} className="flex-1 space-y-3 overflow-y-auto bg-row p-4">
          {messages.map((m) => (
            <div
              key={m.id}
              className={cn("flex", m.author === "AGENT" ? "justify-end" : "justify-start")}
            >
              <div
                className={cn(
                  "max-w-[75%] rounded-panel px-3 py-2 text-sm",
                  m.author === "AGENT"
                    ? "bg-brand text-white"
                    : "bg-card text-ink shadow-card",
                )}
              >
                <p>{m.body}</p>
                <p className={cn("mt-1 text-right text-micro", m.author === "AGENT" ? "text-white/70" : "text-muted-soft")}>
                  {m.timeLabel}
                </p>
              </div>
            </div>
          ))}
          {activeId && messages.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-soft">Aucun message.</p>
          ) : null}
        </div>

        {activeId ? (
          <div role="group" aria-label="Réponses rapides" className="flex gap-2 overflow-x-auto border-t border-black/5 px-3 pt-3 [scrollbar-width:none]">
            {QUICK_REPLIES.map((reply) => (
              <button
                key={reply}
                type="button"
                onClick={() => setDraft(reply)}
                className="h-8.5 shrink-0 whitespace-nowrap rounded-chip-lg bg-gradient-cream px-3 text-xs text-ink shadow-card hover:text-brand focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand"
              >
                {reply}
              </button>
            ))}
          </div>
        ) : null}
        <form onSubmit={submit} className="flex items-center gap-2 p-3">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Écrire un message…"
            disabled={!activeId}
            className="min-w-0 flex-1 rounded-field border border-black/10 px-3 py-2 text-sm text-ink outline-none focus:border-brand disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!activeId || send.isPending || draft.trim().length === 0}
            aria-label="Envoyer"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-field bg-gradient-brand text-white transition-opacity hover:opacity-90 disabled:opacity-40"
          >
            <SendIcon className="h-5 w-5" />
          </button>
        </form>
      </div>

      {activeId ? <ChatContext clientId={activeId} /> : null}
    </section>
  );
}
