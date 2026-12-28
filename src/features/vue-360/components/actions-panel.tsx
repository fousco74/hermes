import type { QuickAction } from "../types";

export default function ActionsPanel({ actions }: { actions: QuickAction[] }) {
  return (
    <section className="rounded-panel bg-card p-5 shadow-card">
      <h2 className="text-sm font-bold text-ink">Actions</h2>

      <div className="mt-4 grid grid-cols-3 gap-4">
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <button
              key={action.id}
              type="button"
              className="flex flex-col items-center justify-center gap-2 rounded-panel bg-card py-4 shadow-tile transition-colors hover:bg-brand-soft"
            >
              <Icon className="h-[30px] w-[30px] text-brand" />
              <span className="text-center text-sm text-brand">{action.label}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
