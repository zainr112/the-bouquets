"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

/** Products a customer has saved with the heart, kept on their phone (no account needed). */
type Ctx = { ids: string[]; has: (id: string) => boolean; toggle: (id: string) => void };
const SavedContext = createContext<Ctx | null>(null);
const KEY = "tb_saved_v1";

export function SavedProvider({ children }: { children: React.ReactNode }) {
  const [ids, setIds] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try { const raw = localStorage.getItem(KEY); if (raw) setIds(JSON.parse(raw)); } catch {}
    setReady(true);
  }, []);
  useEffect(() => { if (ready) try { localStorage.setItem(KEY, JSON.stringify(ids)); } catch {} }, [ids, ready]);
  const toggle = useCallback((id: string) => setIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev].slice(0, 60))), []);
  const value = useMemo(() => ({ ids, has: (id: string) => ids.includes(id), toggle }), [ids, toggle]);
  return <SavedContext.Provider value={value}>{children}</SavedContext.Provider>;
}

export function useSaved() {
  const c = useContext(SavedContext);
  if (!c) throw new Error("useSaved outside SavedProvider");
  return c;
}
