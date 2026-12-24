import type { ReactNode } from "react";

/** Frame of an admin page: its title, a place for a button, and a soft entrance. */
export function AdminPage({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="duration-300 animate-in fade-in slide-in-from-bottom-2 motion-reduce:animate-none">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="min-w-0 break-words text-2xl font-bold tracking-tighter">{title}</h1>
        {action}
      </div>
      {children}
    </div>
  );
}
