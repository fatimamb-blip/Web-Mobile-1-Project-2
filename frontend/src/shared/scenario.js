export const SCENARIOS = {
  "food-rescue": {
    name: "FoodRescue",
    priceUnit: "per package",
    filters: [
      { name: "dietaryTag", label: "Dietary", type: "select", options: ["vegetarian", "vegan", "halal", "gluten-free"] },
      { name: "minDiscount", label: "Minimum discount (%)", type: "select", options: ["10", "25", "50", "75"] },
      { name: "pickupDate", label: "Pickup date", type: "date" },
    ],
    profileFields: [
      { name: "businessName", label: "Business name", providerOnly: true },
      { name: "businessAddress", label: "Business address", providerOnly: true },
      { name: "businessType", label: "Business type", providerOnly: true },
      { name: "openingHours", label: "Opening hours", providerOnly: true },
    ],
  },
};

export function profileFieldsFor(scenario, user) {
  return SCENARIOS[scenario].profileFields.filter(
    (field) => !field.providerOnly || user.roles.includes("provider")
  );
}