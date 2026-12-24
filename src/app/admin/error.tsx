"use client";

import { Button } from "@/components/ui/button";

export default function AdminError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="space-y-4 py-16 text-center">
      <h1 className="text-xl font-bold">Halaman gagal dimuat</h1>
      <p className="text-sm text-muted-foreground">
        GitHub mungkin sedang bermasalah, atau catatan ini rusak. Coba lagi sebentar lagi.
      </p>
      <Button onClick={reset}>Coba lagi</Button>
    </main>
  );
}
