const paths = {
  home: "m3 10 9-7 9 7M5 9v11h5v-6h4v6h5V9",
  right: "m9 6 6 6-6 6",
  left: "m15 6-6 6 6 6",
  down: "m6 9 6 6 6-6",
  search: "M21 21l-4.4-4.4M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z",
  tag: "M3 11V4h7l10 10-7 7L3 11Zm4-3h.01",
  bike: "M8 16a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm16 0a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 16l5-8h6l5 8M9 8l4 8H4m11-8-1-4h4M6 8h4",
  budget: "M3 8h14v10H3zM7 5h14v10M8 13h4",
  engine: "M5 8h3l2-3h6v3h3v10h-7l-3-3H5zM2 9v7m0-3h3m14-2h3v5h-3",
  sort: "M3 7h16m-4-4 4 4-4 4m6 6H5m4-4-4 4 4 4",
  filters: "M4 6h16M4 12h16M4 18h16M8 3v6m8 0v6m-6 0v6",
  grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  list: "M8 5h13M8 12h13M8 19h13M3 5h.01M3 12h.01M3 19h.01",
  heart: "M20.8 5.6a5 5 0 0 0-7 0L12 7.4l-1.8-1.8a5 5 0 0 0-7 7L12 21l8.8-8.4a5 5 0 0 0 0-7Z",
  fuel: "M3 21h12M5 21V3h8v18M5 11h8m0 3h2a2 2 0 0 1 2 2v2a2 2 0 0 0 4 0V9l-3-4",
  arrow: "M3 12h17m-6-6 6 6-6 6",
  profile: "M15.3 8a3.3 3.3 0 1 1-6.6 0 3.3 3.3 0 0 1 6.6 0ZM5.5 20v-1.5a6.5 6.5 0 0 1 13 0V20",
} as const;

export type CatalogIconName = keyof typeof paths;

export function CatalogIcon({ name }: { name: CatalogIconName }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  );
}
