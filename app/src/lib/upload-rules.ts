/** Image types Create uploads; the media route turns each into WebP for the pages. */
export const UPLOAD_TYPES = ["image/png", "image/jpeg", "image/gif", "image/webp", "image/avif"];

/** The same cap the media route reads originals up to, so every upload can be shown. */
export const MAX_UPLOAD_BYTES = 20 * 1024 * 1024;

export const MAX_DESCRIPTION = 1000;

/** Traits on an uploaded piece; each type and value is cut to 60 characters. */
export const MAX_TRAITS = 12;

/** A CIDv0 (Qm…) or a base32 CIDv1 (b…), the two forms Pinata hands back. */
export const CID = /^(Qm[1-9A-HJ-NP-Za-km-z]{44}|b[a-z2-7]{50,100})$/;
