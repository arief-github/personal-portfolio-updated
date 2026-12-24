"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { MAX_UPLOAD_BYTES, type ActionResult, type Proof } from "@/admin/collections";
import { useCsrfToken } from "./csrf";

type Problem = Extract<ActionResult, { error: string }>;

/** Runs a server action, then opens the page it returns or keeps the problem to show. */
export function useSave() {
  const router = useRouter();
  const csrf = useCsrfToken();
  /** For the form's <Honeypot>. */
  const trap = useRef<HTMLInputElement>(null);
  const [pending, startTransition] = useTransition();
  const [problem, setProblem] = useState<Problem | null>(null);

  function save(action: (proof: Proof) => Promise<ActionResult>, files: File[] = []) {
    setProblem(null);
    if (files.reduce((total, file) => total + file.size, 0) > MAX_UPLOAD_BYTES) {
      setProblem({ error: "Gambar baru terlalu besar untuk sekali simpan. Kurangi dulu, lalu simpan bertahap." });
      return;
    }
    startTransition(async () => {
      try {
        const result = await action({ csrf, trap: trap.current?.value ?? "" });
        if (result.error === undefined) router.push(result.next);
        else setProblem(result);
      } catch {
        setProblem({ error: "Tidak bisa menghubungi server. Isian Anda masih ada, coba simpan lagi." });
      }
    });
  }

  return { save, pending, problem, trap };
}
