import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { loadPlanner, savePlanner } from "../data/plannerApi";

const PlannerContext = createContext(null);

export function PlannerProvider({ children }) {
  const [planner, setPlanner] = useState({});
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    loadPlanner()
      .then(data => {
        if (cancelled) return;
        setPlanner(data || {});
        setStatus("ready");
      })
      .catch(loadError => {
        if (cancelled) return;
        setError(loadError.message);
        setStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const updatePlanner = useCallback(updater => {
    setPlanner(current => {
      const next = typeof updater === "function" ? updater(current) : updater;
      savePlanner(next).catch(saveError => {
        setError(saveError.message);
        setStatus("offline");
      });
      return next;
    });
  }, []);

  const value = useMemo(() => ({
    planner,
    status,
    error,
    updatePlanner
  }), [planner, status, error, updatePlanner]);

  return (
    <PlannerContext.Provider value={value}>
      {children}
    </PlannerContext.Provider>
  );
}

export function usePlanner() {
  const value = useContext(PlannerContext);
  if (!value) throw new Error("usePlanner must be used inside PlannerProvider");
  return value;
}
