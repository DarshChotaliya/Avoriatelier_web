const PATHS = {
  menu: 'M3 8h18M3 16h18',
  search: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM15.5 15.5l5 5',
  heart: 'M12 20S3.5 14.8 3.5 8.900A4.400 4.400 0 0 1 12 7.300a4.400 4.400 0 0 1 8.500 1.600C20.500 14.800 12 20 12 20Z',
  bag: 'M5 8h14l-1 12H6L5 8ZM9 8V7a3 3 0 0 1 6 0v1',
  calendar: 'M4 6h16v14H4zM4 10.500h16M8.500 3.500v4M15.500 3.500v4',
  close: 'm5 5 14 14M19 5 5 19',
  next: 'm9 4.500 7.500 7.500L9 19.500',
  prev: 'M15 4.500 7.500 12l7.500 7.500',
} as const;

export function Icon({ name, size = 22 }: { name: keyof typeof PATHS; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}

export function Star({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 1c.8 6.5 4.500 10.200 11 11-6.500.800-10.200 4.500-11 11-.8-6.500-4.500-10.200-11-11C7.500 11.200 11.200 7.500 12 1Z" />
    </svg>
  );
}

export function Gem({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 80 64" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true">
      <path pathLength={1} d="M20 4h40l16 18-36 40L4 22 20 4ZM4 22h72M20 4l8 18 12 40 12-40 8-18M28 22 40 4l12 18" />
    </svg>
  );
}
