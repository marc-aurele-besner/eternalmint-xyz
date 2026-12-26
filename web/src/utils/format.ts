/**
 * Truncates a value to `head…tail` for compact display.
 *
 * Returns the original value when it's shorter than the head+tail window
 * (or empty) so we never render a `0x12…0x34` looking string for short input.
 */
export const truncate = (value: string, head: number, tail: number): string => {
  if (!value) return "";
  if (value.length <= head + tail) return value;
  return `${value.slice(0, head)}…${value.slice(-tail)}`;
};

/** Truncates an Ethereum address as `0x1234…abcd` (6 / 4 split). */
export const truncateAddress = (address: string): string =>
  truncate(address, 6, 4);

/** Truncates a CID as `abcdefghij…uvwxyz` (10 / 6 split). */
export const truncateCid = (cid: string): string => truncate(cid, 10, 6);

export const formatNumber = (value: number): string =>
  value.toLocaleString("en-US");

export const formatCopies = (count: number): string =>
  `${formatNumber(count)} ${count === 1 ? "copy" : "copies"}`;

/** Unix seconds to a date such as `10 Oct 2025`, in UTC so every render agrees. */
export const formatDate = (timestamp: number): string =>
  new Date(timestamp * 1000).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
