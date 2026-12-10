/** Widths the plate and media routes render (a plate is 1.25 times as tall as it is wide). */
export const PLATE_WIDTHS = [480, 720];

/** What a plate seed may look like in a URL: piece addresses and hex seeds both fit. */
export const PLATE_SEED = /^[A-Za-z0-9_-]{1,64}$/;

/** The smallest rendered width that covers the size a page asks for. */
export const plateWidth = (size: number) => PLATE_WIDTHS.find((w) => w >= size) ?? PLATE_WIDTHS[PLATE_WIDTHS.length - 1];
