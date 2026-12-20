/**
 * Date.getTimezoneOffset() returns (UTC - local) in minutes, the opposite
 * sign convention from dateRanges.ts (local = UTC + tzOffsetMinutes).
 */
export function getTzOffsetMinutes(): number {
  return -new Date().getTimezoneOffset();
}
