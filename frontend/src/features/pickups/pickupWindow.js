const TIME_ZONE = "Asia/Baku";

const dayFormat = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "short",
  timeZone: TIME_ZONE,
});

const timeFormat = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: TIME_ZONE,
});

export function formatWindow(startAt, endAt) {
  const start = new Date(startAt);
  const end = new Date(endAt);
  const startDay = dayFormat.format(start);
  const endDay = dayFormat.format(end);
  const endText = startDay === endDay ? timeFormat.format(end) : `${endDay}, ${timeFormat.format(end)}`;
  return `${startDay}, ${timeFormat.format(start)} – ${endText}`;
}

export function getWindowState(startAt, endAt, now) {
  if (now >= Date.parse(endAt)) return "ended";
  if (now >= Date.parse(startAt)) return "open";
  return "upcoming";
}

export function sortByWindow(pickups) {
  return [...pickups].sort(
    (a, b) =>
      Date.parse(a.listingSnapshot.startAt) - Date.parse(b.listingSnapshot.startAt) ||
      Date.parse(a.listingSnapshot.endAt) - Date.parse(b.listingSnapshot.endAt)
  );
}