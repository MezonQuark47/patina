/** Where reports, verification requests and everything else reach the people running Patina. */
export const CONTACT = {
  email: "burakeren844@gmail.com",
  x: "mezonquark47",
  xUrl: "https://x.com/mezonquark47",
};

export const mailto = (subject: string, body: string) =>
  `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
