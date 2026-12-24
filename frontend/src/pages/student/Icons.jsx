const d = {
  home: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',
  calendar: 'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4',
  clipboard: 'M8 4H5v17h14V4h-3M8 2h8v4H8zM8 14l3 3 5-6',
  clock: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l4 2',
  book: 'M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14',
  user: 'M12 3a4.5 4.5 0 100 9 4.5 4.5 0 000-9zM4 21c0-4 3.5-6 8-6s8 2 8 6',
  logout: 'M10 4H4v16h6M9 12h12M17 8l4 4-4 4',
  menu: 'M3 5h18M3 12h18M3 19h18',
  bell: 'M6 16V10a6 6 0 0112 0v6l2 2H4zM10 21h4',
  down: 'M6 9l6 6 6-6',
  right: 'M9 5l7 7-7 7',
  arrow: 'M4 12h16M14 6l6 6-6 6',
  megaphone: 'M3 10v4h4l9 5V5l-9 5zM7 14l2 6h3l-2-5M19 9c1 1.500 1 4.500 0 6',
  cap: 'M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5M22 9v6',
  file: 'M6 3h9l4 4v14H6zM9 11h7M9 15h7',
  signal: 'M12 10a2 2 0 100 4 2 2 0 000-4zM8 8a6 6 0 000 8M16 8a6 6 0 010 8M5 5a10 10 0 000 14M19 5a10 10 0 010 14',
  pencil: 'M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3',
  camera: 'M3 7h4l2-3h6l2 3h4v13H3zM12 10a3.500 3.500 0 100 7 3.500 3.500 0 000-7z',
  check: 'M5 12l5 5L20 7',
  lock: 'M5 11h14v10H5zM8 11V7a4 4 0 018 0v4',
}

export default function Icon({ name, size = 20 }) {
  return (
    <svg className="sd-icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d[name]} />
    </svg>
  )
}
