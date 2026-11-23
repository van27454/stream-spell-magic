import { createContext, createElement, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useAuthIdentity } from "@/components/AuthIdentity";
import { getSpallWorkspace, saveSpallWorkspace } from "@/lib/spall.functions";
import { activateWorkspace, useStore, type State } from "@/lib/store";

function useWorkspaceSync() {
  const { userId, loading } = useAuthIdentity();
  const state = useStore();
  const load = useServerFn(getSpallWorkspace);
  const save = useServerFn(saveSpallWorkspace);
  const [readyFor, setReadyFor] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [retry, setRetry] = useState(0);
  const lastSaved = useRef<State | null>(null);
  const queue = useRef(Promise.resolve());
  const currentUser = useRef(userId);
  currentUser.current = userId;
  const key = userId ?? "guest";
  useEffect(() => {
    if (loading) return;
    let active = true;
    setReadyFor(null); setError("");
    if (!userId) {
      activateWorkspace({ projects: [], inspections: [], defects: [] }, "guest");
      setReadyFor("guest");
      return;
    }
    void load().then((data) => {
      if (!active) return;
      activateWorkspace(data, userId);
      lastSaved.current = data;
      setReadyFor(userId);
    }).catch(() => { if (active) setError("Your inspections could not be loaded. Please try again."); });
    return () => { active = false; };
  }, [userId, loading, load, retry]);
  useEffect(() => {
    if (!userId || readyFor !== userId || lastSaved.current === state) return;
    const snapshot = state;
    setSaving(true);
    queue.current = queue.current.then(async () => {
      if (currentUser.current !== userId) return;
      try { await save({ data: snapshot }); lastSaved.current = snapshot; setError(""); }
      catch { setError("Changes are not saved yet. Keep this page open and retry."); }
      finally { setSaving(false); }
    });
  }, [state, readyFor, userId, save]);
  return {
    userId, ready: !loading && readyFor === key, saving, error,
    retry: () => {
      if (readyFor === key && userId) {
        setSaving(true);
        void save({ data: state }).then(() => { lastSaved.current = state; setError(""); }).catch(() => setError("Changes are not saved yet. Please retry.")).finally(() => setSaving(false));
      } else setRetry((x) => x + 1);
    },
  };
}

const WorkspaceContext = createContext<ReturnType<typeof useWorkspaceSync> | null>(null);
export function SpallWorkspaceProvider({ children }: { children: ReactNode }) {
  const value = useWorkspaceSync();
  return createElement(WorkspaceContext.Provider, { value }, children);
}
export function useSpallWorkspace() {
  const workspace = useContext(WorkspaceContext);
  if (!workspace) throw new Error("Inspection workspace is unavailable.");
  return workspace;
}