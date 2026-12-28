import type { Note } from "../types";

export default function NotesCard({ note }: { note: Note }) {
  return (
    <section className="rounded-panel bg-card p-5 shadow-card">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-ink">Notes</h2>
        <button type="button" className="text-sm text-brand hover:opacity-80">
          Ajouter +
        </button>
      </div>

      <div className="mt-4 rounded-panel bg-row p-4 shadow-card">
        <p className="text-sm text-muted">{note.content}</p>
        <p className="mt-3 text-right text-mini text-muted">{note.author}</p>
      </div>
    </section>
  );
}
