/** Invalid game commands are recoverable; programming errors must remain visible. */
export class RuleError extends Error {}
export function requireRule(condition, message) {
  if (!condition) throw new RuleError(message);
}
export function integer(value, name, min = 0) {
  requireRule(Number.isSafeInteger(value) && value >= min, `${name} invalide.`);
  return value;
}
