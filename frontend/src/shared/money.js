export function formatPrice(qepik) {
  return qepik === 0 ? "Free" : (qepik / 100).toFixed(2) + " AZN";
}

export function parsePrice(text) {
  const value = text.trim().replace(",", ".");
  return /^\d{1,7}(\.\d{1,2})?$/.test(value) ? Math.round(Number(value) * 100) : null;
}