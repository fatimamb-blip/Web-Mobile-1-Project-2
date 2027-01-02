
export function getTransactionActions(
  status,
  role,
  pickupEnd,
  pickupStart,
  now = Date.now()
) {
  const pickupEnded =
    pickupEnd && now >= new Date(pickupEnd).getTime();

  const pickupStarted =
    pickupStart && now >= new Date(pickupStart).getTime();

  if (status === "pending") {
    if (role === "provider") {
      return pickupEnded
        ? ["rejected"]
        : ["confirmed", "rejected"];
    }

    if (role === "consumer") {
      return ["withdrawn"];
    }
  }

  if (status === "confirmed") {
    if (role === "provider") {
      return pickupEnded
        ? ["cancelled"]
        : ["in_progress", "cancelled"];
    }

    if (role === "consumer") {
      return ["cancelled"];
    }
  }

  if (status === "in_progress" && role === "provider") {
    const actions = [];

    if (pickupStarted) {
      actions.push("completed");
    }

    if (pickupEnded) {
      actions.push("cancelled");
    }

    return actions;
  }

  return [];
}
