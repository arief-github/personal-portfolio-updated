"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { Button, type ButtonProps } from "@/components/ui/button";

const CsrfContext = createContext({ token: "", setToken: (_token: string) => {} });

export function CsrfProvider({ token: initial, children }: { token: string; children: ReactNode }) {
  const [token, setToken] = useState(initial);
  return <CsrfContext.Provider value={{ token, setToken }}>{children}</CsrfContext.Provider>;
}

export function useCsrf() {
  return useContext(CsrfContext);
}

/**
 * Use this for every button that changes something. The token is in the button
 * itself, and `useSave` sends the value it finds there, so a button whose value
 * was changed or removed is refused by the server.
 */
export function CsrfButton(props: Omit<ButtonProps, "name" | "value">) {
  const { token } = useCsrf();
  return <Button {...props} name="csrf" value={token} />;
}
