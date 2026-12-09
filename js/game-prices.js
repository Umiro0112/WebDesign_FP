// Shared fictional prices; every catalog and receipt uses the same values.
export function gamePrice(value, category = "goods") {
  const divisor = { goods: 10, mall: 25, hotel: 50, karaoke: 20 }[category] || 10;
  return Math.max(category === "hotel" || category === "karaoke" ? 1 : 20, Math.round(value / divisor));
}
