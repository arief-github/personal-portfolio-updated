import type { ReactNode } from "react";

const STATUS: Record<string, string> = {
  saved: "Tersimpan. Perubahan sedang diterbitkan dan biasanya tampil di web dalam 1 sampai 2 menit. Prosesnya bisa dilihat di Ringkasan.",
  unchanged: "Tidak ada yang berubah, jadi tidak ada yang disimpan.",
};

interface Props {
  title: string;
  status?: string;
  children?: ReactNode;
}

/** Title of an admin page, with the outcome of the last save when there is one. */
export function PageHeader({ title, status, children }: Props) {
  return (
    <div className="mb-6 space-y-4">
      {status && STATUS[status] && (
        <p role="status" className="rounded-md border bg-muted px-3 py-2 text-sm">
          {STATUS[status]}
        </p>
      )}
      <div className="flex items-center justify-between gap-4">
        <h1 className="min-w-0 break-words text-2xl font-bold tracking-tighter">{title}</h1>
        {children}
      </div>
    </div>
  );
}
