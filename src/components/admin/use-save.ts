"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { MAX_UPLOAD_BYTES, type ActionResult, type Proof } from "@/admin/collections";
import { useCsrf } from "./csrf";
import { useToast } from "./toast";

type Problem = Extract<ActionResult, { error: string }>;

/** Runs a server action, then opens the page it returns or keeps the problem to show. */
export function useSave() {
  const router = useRouter();
  const { setToken } = useCsrf();
  const toast = useToast();
  /** For the form's <Honeypot>. */
  const trap = useRef<HTMLInputElement>(null);
  const [pending, startTransition] = useTransition();
  const [problem, setProblem] = useState<Problem | null>(null);

  /** `button` is the <CsrfButton> that was pressed. */
  function save(
    button: HTMLButtonElement | null,
    action: (proof: Proof) => Promise<ActionResult>,
    files: File[] = []
  ) {
    const csrf = button?.value ?? "";
    const fail = (failure: Problem) => {
      setProblem(failure);
      toast("error", failure.error);
    };
    setProblem(null);
    if (files.reduce((total, file) => total + file.size, 0) > MAX_UPLOAD_BYTES) {
      fail({ error: "Gambar baru terlalu besar untuk sekali simpan. Kurangi dulu, lalu simpan bertahap." });
      return;
    }
    startTransition(async () => {
      try {
        const result = await action({ csrf, trap: trap.current?.value ?? "" });
        if (result.error === undefined) {
          if (result.message) toast("success", result.message);
          // A transition of its own keeps the button busy until the page opens.
          startTransition(() => router.push(result.next));
        } else {
          if (result.csrf) setToken(result.csrf);
          fail(result);
        }
      } catch {
        fail({ error: "Tidak bisa menghubungi server. Isian Anda masih ada, coba simpan lagi." });
      }
    });
  }

  return { save, pending, problem, trap };
}
