"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { MAX_UPLOAD_BYTES, type ActionResult, type Proof } from "@/admin/collections";
import { useCsrf } from "./csrf";

type Problem = Extract<ActionResult, { error: string }>;

/** Runs a server action, then opens the page it returns or keeps the problem to show. */
export function useSave() {
  const router = useRouter();
  const { setToken } = useCsrf();
  /** For the form's <Honeypot>. */
  const trap = useRef<HTMLInputElement>(null);
  const [pending, startTransition] = useTransition();
  const [problem, setProblem] = useState<Problem | null>(null);

  /** `button` is the <CsrfButton> that was pressed. */
  function save(
    button: HTMLButtonElement | null,
    action: (proof: Proof) => Promise<ActionResult>, files: File[] = []
  ) {
    const csrf = button?.value ?? "";
    setProblem(null);
    if (files.reduce((total, file) => total + file.size, 0) > MAX_UPLOAD_BYTES) {
      setProblem({ error: "Gambar baru terlalu besar untuk sekali simpan. Kurangi dulu, lalu simpan bertahap." });
      return;
    }
    startTransition(async () => {
      try {
        const result = await action({ csrf, trap: trap.current?.value ?? "" });
        if (result.error === undefined) router.push(result.next);
        else {
          if (result.csrf) setToken(result.csrf);
          setProblem(result);
        }
      } catch {
        setProblem({ error: "Tidak bisa menghubungi server. Isian Anda masih ada, coba simpan lagi." });
      }
    });
  }

  return { save, pending, problem, trap };
}
