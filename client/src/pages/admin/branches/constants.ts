export const DAYS = [
  { key: "mon", label: "Mon" },
  { key: "tue", label: "Tue" },
  { key: "wed", label: "Wed" },
  { key: "thu", label: "Thu" },
  { key: "fri", label: "Fri" },
  { key: "sat", label: "Sat" },
  { key: "sun", label: "Sun" },
];

export const DEFAULT_OPENING_HOURS: Record<
  string,
  { open: string; close: string; closed: boolean }
> = Object.fromEntries(
  DAYS.map(({ key }) => [key, { open: "09:00", close: "18:00", closed: key === "sun" }]),
);

export const BRANCH_COLORS = [
  "#8b5cf6",
  "#3b82f6",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#ec4899",
  "#06b6d4",
  "#84cc16",
  "#f97316",
  "#6366f1",
];

export const TIMEZONES = [
  "UTC",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "America/Toronto",
  "Europe/London",
  "Europe/Paris",
  "Europe/Berlin",
  "Asia/Dubai",
  "Asia/Kolkata",
  "Asia/Singapore",
  "Asia/Tokyo",
  "Asia/Manila",
  "Australia/Sydney",
  "Pacific/Auckland",
];

export const BUSINESS_TYPES: { value: string; label: string }[] = [
  { value: "food_beverage", label: "Food & Beverage" },
  { value: "retail", label: "Retail" },
  { value: "services", label: "Services" },
];

export const BUSINESS_SUBTYPES: Record<string, { value: string; label: string }[]> = {
  food_beverage: [
    { value: "cafe", label: "Cafe / Coffee Shop" },
    { value: "restaurant", label: "Restaurant" },
    { value: "bakery", label: "Bakery" },
    { value: "bar", label: "Bar / Pub" },
    { value: "food_truck", label: "Food Truck" },
  ],
  retail: [
    { value: "clothing", label: "Clothing / Fashion" },
    { value: "electronics", label: "Electronics" },
    { value: "grocery", label: "Grocery / Supermarket" },
    { value: "bookstore", label: "Bookstore" },
  ],
  services: [
    { value: "salon", label: "Salon / Barbershop" },
    { value: "gym", label: "Gym / Fitness Center" },
    { value: "spa", label: "Spa / Wellness" },
    { value: "clinic", label: "Clinic / Healthcare" },
    { value: "laundry", label: "Laundry / Dry Cleaning" },
    { value: "car_wash", label: "Car Wash / Auto Detailing" },
    { value: "pet_grooming", label: "Pet Grooming" },
    { value: "photography", label: "Photography / Studio" },
    { value: "cleaning", label: "Cleaning Service" },
    { value: "tutoring", label: "Tutoring / Education" },
    { value: "repair", label: "Repair & Maintenance" },
  ],
};

export const TEMPLATE_GROUPS = BUSINESS_TYPES.filter(
  (t) => (BUSINESS_SUBTYPES[t.value] ?? []).length > 0,
).map((t) => ({ type: t.value, label: t.label }));
