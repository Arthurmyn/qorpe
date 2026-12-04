// Kept separate from storage.ts (server-only, Node APIs) so client code and validation can import it.
export const IMAGE_KEY_PATTERN = /^products\/[a-f0-9]{32}\.webp$/;
