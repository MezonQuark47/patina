/** Past this many characters a name may run to several lines, so it stops after two. */
const LONG = 28;

/**
 * A piece's or collection's name as its creator wrote it. One with no spaces
 * still wraps, and a long one is cut after two lines with the whole name in
 * its title. Short names render exactly as plain text would.
 */
export function NameText({ text }: { text: string }) {
  const long = text.length > LONG;
  return (
    <span className="name-text" data-long={long || undefined} title={long ? text : undefined}>
      {text}
    </span>
  );
}
