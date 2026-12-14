/**
 * Centralized configuration for inventory expiry and stock alert thresholds.
 *
 * `nearExpiryWarningDays` defaults to 30 days as an implementation assumption
 * for demonstration so near-expiry logic stays centralized in one place.
 */
export const INVENTORY_ALERT_CONFIG = {
  nearExpiryWarningDays: 30,
} as const;
