import type { Exhibition } from "@/content/exhibitions";

const fmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const day = (iso: string) => fmt.format(new Date(`${iso}T00:00:00Z`));

/** "On view" / "Closed" and the run of dates, compared by calendar day in UTC. */
export function showDates(show: Pick<Exhibition, "opens" | "closes">, today = new Date().toISOString().slice(0, 10)) {
  const state = show.opens > today ? "Opening soon" : show.closes && show.closes < today ? "Closed" : "On view";
  const text = show.closes ? `${day(show.opens)} – ${day(show.closes)}` : `From ${day(show.opens)}`;
  return { state, text };
}
