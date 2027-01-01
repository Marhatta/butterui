const NOTES = [
  { title: "Trip to Lisbon", text: "Book the tram tour", date: "Today" },
  { title: "Team meeting", text: "Ask about the new office", date: "Mon" },
  { title: "Lemon pasta", text: "Add the zest at the end", date: "Dec 21" },
];

/** What a made-up notes app shows, so the widget has an app around it. */
export function NoteList() {
  return (
    <ul className="w-full divide-y divide-butterui-border text-start">
      {NOTES.map(({ title, text, date }) => (
        <li key={title} className="flex h-9 items-center gap-2.5">
          <span className="shrink-0 font-medium">{title}</span>
          <span className="min-w-0 flex-1 truncate text-butterui-muted">
            {text}
          </span>
          <span className="shrink-0 text-butterui-muted text-xs">{date}</span>
        </li>
      ))}
    </ul>
  );
}
