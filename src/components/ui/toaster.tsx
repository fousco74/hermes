"use client";

import { cn } from "@/lib/utils";
import { useToastStore } from "@/stores/toast-store";

export default function Toaster() {
  const toasts = useToastStore((state) => state.toasts);
  const dismiss = useToastStore((state) => state.dismiss);

  return (
    <div className="pointer-events-none fixed inset-x-3 top-34 z-50 flex sm:left-auto sm:right-6 sm:w-82.5 md:top-28 flex-col gap-2">
      {toasts.map((t) => (
        <button
          key={t.id}
          type="button"
          onClick={() => dismiss(t.id)}
          className={cn(
            "pointer-events-auto rounded-row px-4 py-3 text-left text-sm text-white shadow-popover transition-all",
            t.variant === "success" && "bg-success",
            t.variant === "error" && "bg-danger",
            t.variant === "info" && "bg-ink",
          )}
        >
          {t.message}
        </button>
      ))}
    </div>
  );
}
