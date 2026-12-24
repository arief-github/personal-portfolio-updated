"use client";

import { CheckCircle2Icon, CircleAlertIcon, XIcon } from "lucide-react";
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type Kind = "success" | "error";

interface Toast {
  id: number;
  kind: Kind;
  message: string;
}

const DURATION_MS: Record<Kind, number> = { success: 5000, error: 8000 };

const ToastContext = createContext<(kind: Kind, message: string) => void>(() => {});

export function useToast() {
  return useContext(ToastContext);
}

/** Sits in the layout, so a message stays while the page behind it changes. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const nextId = useRef(0);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const show = useCallback(
    (kind: Kind, message: string) => {
      const id = nextId.current++;
      // The three latest are enough; more would cover the page.
      setToasts((current) => [...current.slice(-2), { id, kind, message }]);
      setTimeout(() => dismiss(id), DURATION_MS[kind]);
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={show}>
      {children}
      {/* Always present: screen readers only announce changes inside a region they know. */}
      <div
        role="status"
        className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col items-center gap-2 sm:left-auto sm:right-6 sm:w-96 sm:items-stretch"
      >
        {toasts.map(({ id, kind, message }) => {
          const Icon = kind === "success" ? CheckCircle2Icon : CircleAlertIcon;
          return (
            <div
              key={id}
              data-toast={kind}
              className="pointer-events-auto flex w-full items-start gap-3 rounded-lg border bg-popover p-4 text-sm text-popover-foreground shadow-lg duration-300 animate-in fade-in slide-in-from-bottom-4 motion-reduce:animate-none"
            >
              <Icon
                aria-hidden="true"
                className={cn(
                  "mt-0.5 size-4 shrink-0",
                  kind === "success"
                    ? "text-green-700 dark:text-green-400"
                    : "text-red-700 dark:text-red-400"
                )}
              />
              <p className="flex-1">{message}</p>
              <button
                type="button"
                aria-label="Tutup pesan"
                onClick={() => dismiss(id)}
                className="-m-1 rounded p-1 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <XIcon className="size-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}
