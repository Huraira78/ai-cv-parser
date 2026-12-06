// 24×24 stroke icons drawn for this app; decorative, so hidden from assistive technology.
const ICONS = {
  upload: [
    'M12 16V4',
    'M7 9l5-5 5 5',
    'M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4',
  ],
  review: [
    'M6 3h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z',
    'M8.5 12l2.5 2.5 4.5-5',
  ],
  score: ['M3 15a9 9 0 0 1 18 0', 'M12 15l4.5-4.5', 'M3 19h18'],
  spark: [
    'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z',
    'M19 16v5',
    'M16.5 18.5h5',
  ],
  layers: ['M12 3l9 5-9 5-9-5 9-5z', 'M3 12.5l9 5 9-5', 'M3 16.5l9 5 9-5'],
  shield: [
    'M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6l8-3z',
    'M8.5 12l2.5 2.5 4.5-5',
  ],
};

/** Renders one of the app's icons by name; size it with CSS width. */
export default function Icon({ name }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
