export function IconLinkedIn({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.47-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45ZM22.23 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.22.79 24 1.77 24h20.46c.98 0 1.77-.78 1.77-1.73V1.73C24 .77 23.21 0 22.23 0Z" />
    </svg>
  );
}

export function IconGitHub({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 .3a12 12 0 0 0-3.79 23.4c.6.11.82-.26.82-.58v-2.02c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.33-1.76-1.33-1.76-1.09-.74.08-.73.08-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.83 2.8 1.3 3.49.99.11-.78.42-1.3.76-1.6-2.66-.3-5.46-1.33-5.46-5.93 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.25 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.8 5.62-5.48 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.22.7.83.58A12 12 0 0 0 12 .3Z" />
    </svg>
  );
}

export function IconMail({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4 6.5h16a1.5 1.5 0 0 1 1.5 1.5v10A1.5 1.5 0 0 1 20 19.5H4A1.5 1.5 0 0 1 2.5 18V8A1.5 1.5 0 0 1 4 6.5Z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="m3.5 8 8.5 6 8.5-6"
      />
    </svg>
  );
}

/* Sun and moon are in the colours of the toys, with a lit side like them */
export function IconSun({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 1.8v2.4M12 19.8v2.4M1.8 12h2.4M19.8 12h2.4M4.8 4.8l1.7 1.7M17.5 17.5l1.7 1.7M4.8 19.2l1.7-1.7M17.5 6.5l1.7-1.7"
        stroke="#ff8a1f"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <circle cx="12" cy="12" r="5.6" fill="#ff9d1f" />
      <circle cx="11.5" cy="11.4" r="4.8" fill="#ffc21a" />
    </svg>
  );
}

export function IconMoon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M10.2 2.6a9.6 9.6 0 1 0 11.2 11.6A7.8 7.8 0 0 1 10.2 2.6Z" fill="#2b3fff" />
      <path d="M8.2 4.6a8 8 0 0 0-2.9 12.6A10.6 10.6 0 0 1 8.2 4.6Z" fill="#8b97ff" />
      <path d="M17.6 2.2l1.2 2.9 2.9 1.2-2.9 1.2-1.2 2.9-1.2-2.9-2.9-1.2 2.9-1.2Z" fill="#ffc21a" stroke="#ffc21a" strokeWidth="1" strokeLinejoin="round" />
    </svg>
  );
}

export function IconPhone({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M6.6 4.8h2.2l1.1 2.7-1.4 1.4a12.5 12.5 0 0 0 6.6 6.6l1.4-1.4 2.7 1.1v2.2c0 .7-.6 1.3-1.3 1.3A15.5 15.5 0 0 1 5.3 6.1c0-.7.6-1.3 1.3-1.3Z"
      />
    </svg>
  );
}

export function IconArrowRight({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export function IconTurn({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20 12a8 8 0 1 1-2.6-5.9L20 8.5M20 3.5v5h-5" />
    </svg>
  );
}

export function IconArrowUpRight({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M7 17 17 7M9 7h8v8" />
    </svg>
  );
}

/** A tuft of the lawn; its blades sway under the pointer (.tuft in the stylesheet). */
export function IconGrass({ className = "" }: { className?: string }) {
  return (
    <svg className={`tuft ${className}`} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M8.6 21C7.8 17.6 5.6 15.2 2.2 14c4.6-.1 7.7 2.3 8.6 7z" />
      <path d="M15.4 21c.8-3.4 3-5.8 6.4-7-4.6-.1-7.7 2.3-8.6 7z" />
      <path d="M9.6 21C9.2 14.8 7.6 10.200 4.600 6.600c4.800 2.300 7.400 7.600 7.500 14.400z" />
      <path d="M14.400 21c.300-6.600 2-11.400 5.200-15.200-5 2.500-7.700 8.100-7.700 15.200z" />
      <path d="M10.400 21C10 14.600 10.500 8.400 12.400 2.400c1.700 6.200 2 12.400 1.200 18.600z" />
    </svg>
  );
}

export function IconDownload({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 4v12m0 0 4.5-4.5M12 16l-4.5-4.5M5 20h14"
      />
    </svg>
  );
}
