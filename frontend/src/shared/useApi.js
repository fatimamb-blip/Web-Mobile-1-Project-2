import { useEffect, useState } from "react";
import { apiRequest } from "./api.js";

export function useApi(path, userId) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState({ key: null, body: null, error: null });

  const key = path === null ? null : `${userId ?? ""}|${path}|${attempt}`;

  useEffect(() => {
    if (key === null) return;
    const controller = new AbortController();

    apiRequest(path, { userId, signal: controller.signal })
      .then((body) => setResult({ key, body, error: null }))
      .catch((error) => {
        if (!controller.signal.aborted) setResult({ key, body: null, error });
      });

    return () => controller.abort();
  }, [key, path, userId]);

  const ready = result.key === key;
  return {
    data: ready ? result.body?.data ?? null : null,
    pagination: ready ? result.body?.pagination ?? null : null,
    error: ready ? result.error : null,
    loading: key !== null && !ready,
    reload: () => setAttempt((n) => n + 1),
  };
}