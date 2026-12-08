/** Shared terrain profile: scenery and ground use the same height, with a flat house platform. */
export function shoreWobble(a: number) {
  return 1 + .055 * Math.sin(a * 3 + .6) + .035 * Math.sin(a * 7 + 2.1) + .018 * Math.sin(a * 11)
}
export function groundHeight(x: number, z: number) {
  const r = Math.hypot(x, z) / shoreWobble(Math.atan2(z, x))
  if (r <= 8.3) return 1.8
  if (r <= 9.5) return 1.8 - (r - 8.3) * .32
  if (r <= 11.6) return 1.416 - (r - 9.5) * .34
  return .702 - (r - 11.6) * .72
}
