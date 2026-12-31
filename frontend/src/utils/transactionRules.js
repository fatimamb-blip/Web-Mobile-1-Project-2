export function getTransactionActions(status, role, pickupEnd) {
  if (status === "pending") {
    if (role === "provider") {
      return ["confirmed", "rejected"];
    }

    if (role === "consumer") {
      return ["withdrawn"];
    }
  }

  if (status === "confirmed") {
    if (role === "provider") {
      return ["in_progress", "cancelled"];
    }

    if (role === "consumer") {
      return ["cancelled"];
    }
  }

  if (status === "in_progress" && role === "provider") {
    const pickupEnded =
      pickupEnd && Date.now() >= new Date(pickupEnd).getTime();

    if (pickupEnded) {
      return ["completed", "cancelled"];
    }

    return ["completed"];
  }

  return [];
}