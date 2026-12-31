export const demoTransactions = [
  {
    id: 1,
    title: "Bakery Rescue Box",
    providerId: 1,
    consumerId: 2,
    quantity: 3,
    totalPrice: 1500,
    status: "pending",
    history: [
      {
        status: "pending",
        changedAt: new Date().toISOString()
      }
    ]
  },
  {
    id: 2,
    title: "Vegetable Package",
    providerId: 1,
    consumerId: 2,
    quantity: 2,
    totalPrice: 1000,
    status: "confirmed",
    history: [
      { status: "pending" },
      { status: "confirmed" }
    ]
  },
  {
    id: 3,
    title: "Lunch Rescue Box",
    providerId: 1,
    consumerId: 2,
    quantity: 1,
    totalPrice: 500,
    status: "in_progress",
    pickupEnd: "2026-12-29T20:00:00+04:00",
    history: [
      { status: "pending" },
      { status: "confirmed" },
      { status: "in_progress" }
    ]
  },
  {
    id: 4,
    title: "Fruit Package",
    providerId: 1,
    consumerId: 2,
    quantity: 2,
    totalPrice: 800,
    status: "completed",
    history: [
      { status: "pending" },
      { status: "confirmed" },
      { status: "in_progress" },
      { status: "completed" }
    ]
  }
];