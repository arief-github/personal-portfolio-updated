"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";

export default function AdminError({ reset }: { error: Error; reset: () => void }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  // `reset` alone would show the same failed answer again.
  function retry() {
    startTransition(() => {
      router.refresh();
      reset();
    });
  }

  return (
    <main className="space-y-4 py-16 text-center">
      <h1 className="text-xl font-bold">Halaman gagal dimuat</h1>
      <p className="text-sm text-muted-foreground">
        GitHub tidak menjawab atau sedang bermasalah, atau catatan ini rusak. Coba lagi sebentar lagi.
      </p>
      <Button disabled={pending} onClick={retry}>
        {pending ? "Memuat..." : "Coba lagi"}
      </Button>
    </main>
  );
}
