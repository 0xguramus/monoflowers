// Delivery and pick-up windows, shown on the pages and offered in the order form (Tbilisi time).
export const SLOTS = [[12, 14], [14, 16], [16, 18], [18, 20], [20, 22], [22, 23]];
export const slotText = ([a, b]) => `${a}:00–${b}:00`;

// The first window that can still be ordered: today's while at least an hour of it is left, otherwise tomorrow's first.
export function nearestSlot(now = Date.now()) {
  const t = new Date(now + 4 * 36e5);
  const min = t.getUTCHours() * 60 + t.getUTCMinutes();
  const slot = SLOTS.find(([, end]) => end * 60 - 60 >= min);
  return { today: !!slot, text: slotText(slot || SLOTS[0]) };
}
