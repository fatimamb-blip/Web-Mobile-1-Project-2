import { api } from "./client.js";

export async function getTransactions(userId, role = "all") {
  const transactions = [];
  let page = 1;

  while (true) {
    const params = new URLSearchParams({
      role,
      page,
      limit: 20
    });

    const result = await api.get(
      `/transactions?${params}`,
      userId
    );

    transactions.push(...result.data);

    if (!result.pagination.hasNextPage) {
      break;
    }

    page++;
  }

  return transactions;
}

export async function getTransactionById(id, userId) {
  const result = await api.get(
    `/transactions/${id}`,
    userId
  );

  return result.data;
}

export async function updateTransactionStatus(
  id,
  status,
  userId,
  reason
) {
  const body = { status };

  if (reason?.trim()) {
    body.reason = reason.trim();
  }

  const result = await api.patch(
    `/transactions/${id}/status`,
    body,
    userId
  );

  return result.data;
}