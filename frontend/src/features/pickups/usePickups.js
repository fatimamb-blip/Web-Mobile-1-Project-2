import { useEffect, useState } from "react";
import { apiRequest } from "../../shared/api.js";

async function loadAllPages(status, userId, signal) {
  const reservations = [];
  let page = 1;
  let hasNextPage = true;

  while (hasNextPage) {
    const path = `/transactions?role=consumer&status=${status}&limit=100&page=${page}`;
    const result = await apiRequest(path, { userId, signal });
    reservations.push(...result.data);
    hasNextPage = result.pagination.hasNextPage;
    page += 1;
  }
  return reservations;
}

export function usePickups(userId) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState({ key: null, pickups: [], error: null });

  const key = userId ? `${userId}|${attempt}` : null;

  useEffect(() => {
    if (key === null) return;
    const controller = new AbortController();

    Promise.all([
      loadAllPages("confirmed", userId, controller.signal),
      loadAllPages("in_progress", userId, controller.signal),
    ])
      .then(([confirmed, ready]) => {
        const byId = new Map([...confirmed, ...ready].map((item) => [item.id, item]));
        setResult({ key, pickups: [...byId.values()], error: null });
      })
      .catch((error) => {
        if (!controller.signal.aborted) setResult({ key, pickups: [], error });
      });

    return () => controller.abort();
  }, [key, userId]);

  const ready = result.key === key;
  return {
    pickups: ready ? result.pickups : [],
    error: ready ? result.error : null,
    loading: key !== null && !ready,
    reload: () => setAttempt((n) => n + 1),
  };
}