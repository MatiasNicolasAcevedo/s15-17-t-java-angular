import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError } from "../services/http";

interface Settled<T> {
  key: string;
  data?: T;
  error?: ApiError;
}

/**
 * Loads data and loads it again when `key` changes. With a null key it waits.
 * While a new key loads, `data` is undefined: nothing from the previous one is shown.
 */
export function useRequest<T>(key: string | null, load: (signal: AbortSignal) => Promise<T>) {
  const [attempt, setAttempt] = useState(0);
  const [settled, setSettled] = useState<Settled<T> | null>(null);
  const latest = useRef(load);
  useEffect(() => {
    latest.current = load;
  });

  const current = key === null ? null : `${attempt} ${key}`;
  useEffect(() => {
    if (current === null) return;
    const controller = new AbortController();
    latest
      .current(controller.signal)
      .then((data) => !controller.signal.aborted && setSettled({ key: current, data }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const known = error instanceof ApiError ? error : new ApiError(-1, "Algo salió mal. Probá de nuevo.");
        setSettled({ key: current, error: known });
      });
    return () => controller.abort();
  }, [current]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);
  const answer = settled?.key === current ? settled : null;
  return { data: answer?.data, error: answer?.error, loading: current !== null && !answer, reload };
}
