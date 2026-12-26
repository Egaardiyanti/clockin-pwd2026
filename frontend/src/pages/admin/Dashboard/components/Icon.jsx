const p = {
  home: "M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6",
  user: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0",
  users:
    "M9 11a4 4 0 100-8 4 4 0 000 8zM2 21a7 7 0 0114 0M16 4a4 4 0 010 7M18 15a7 7 0 014 6",
  cap: "M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5",
  book: "M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zv14",
  layers: "M12 3l9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5",
  pin: "M12 21s-7-6-7-12a7 7 0 0114 0c0 6-7 12-7 12zM12 11.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z",
  calendar: "M4 5h16v16H4zM4 10h16M8 3v4M16 3v4",
  clock: "M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2",
  chart: "M5 20v-8M12 20V4M19 20v-11",
  bell: "M6 16V10a6 6 0 0112 0v6l2 2H4zM10 21h4",
  pulse: "M2 12h4l3-8 6 16 3-8h4",
  play: "M12 21a9 9 0 100-18 9 9 0 000 18zM10 8l6 4-6 4z",
  laptop: "M5 5h14v11H5zM2 19h20",
  check: "M5 12l5 5 9-10",
  logout: "M10 4H4v16h6M9 12h11M16 8l4 4-4 4",
};

export default function Icon({ name, size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={p[name]} />
    </svg>
  );
}
