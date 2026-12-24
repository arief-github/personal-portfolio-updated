"use client";

import { createContext, useContext, type ReactNode } from "react";

const CsrfContext = createContext("");

/** A component of its own, because server components cannot render a context directly. */
export function CsrfProvider({ value, children }: { value: string; children: ReactNode }) {
  return <CsrfContext.Provider value={value}>{children}</CsrfContext.Provider>;
}

export function useCsrfToken() {
  return useContext(CsrfContext);
}
