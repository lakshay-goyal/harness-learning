import React, { createContext, useContext, useEffect, useState } from "react";

const KEY = "harness-notes-read";
const Context = createContext<{ read: Set<string>; toggle: (slug: string, on?: boolean) => void }>({ read: new Set(), toggle: () => {} });

function load() {
  try {
    return new Set<string>(JSON.parse(localStorage.getItem(KEY) ?? "[]"));
  } catch {
    return new Set<string>();
  }
}

/** Remembers which posts have been read, in this browser only. */
export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const [read, setRead] = useState(load);
  useEffect(() => localStorage.setItem(KEY, JSON.stringify([...read])), [read]);
  const toggle = (slug: string, on?: boolean) =>
    setRead((prev) => {
      const next = new Set(prev);
      if (on ?? !prev.has(slug)) next.add(slug);
      else next.delete(slug);
      return next;
    });
  return <Context.Provider value={{ read, toggle }}>{children}</Context.Provider>;
}

export const useProgress = () => useContext(Context);
