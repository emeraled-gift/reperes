/** Shared constants that are safe to import from client and server code. */

export const UNKNOWN = '[[À VÉRIFIER]]';

export const STORAGE_KEYS = {
  safety: 'reperes.safety.v1',
  resources: 'reperes.resources.v1',
} as const;

export const SAFETY_EXPIRY_DAYS = 7;
/** Removed product feature; purged once on load. */
export const LEGACY_INSTALL_KEY = 'reperes.install.v1';

export const EXIT_SESSION_KEY = 'reperes.exited';

