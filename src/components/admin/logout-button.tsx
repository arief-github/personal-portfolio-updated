"use client";

import { useFormStatus } from "react-dom";
import { CsrfButton } from "./csrf";

export function LogoutButton() {
  const { pending } = useFormStatus();
  return (
    <CsrfButton variant="ghost" size="sm" pending={pending}>
      Keluar
    </CsrfButton>
  );
}
