import React from "react";
import { IconName } from "../../types/project";

export function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, React.ReactNode> = {
    apple: (<><path d="M12 7c-1.8-2-4.8-1.8-6.3.2-2 2.7-.8 8.6 2.2 11.8 1.4 1.5 2.7.3 4.1.3s2.7 1.2 4.1-.3c3-3.2 4.2-9.1 2.2-11.8C16.8 5.2 13.8 5 12 7Z" /><path d="M12 7c0-2.5 1.3-4 3.8-4M12 7c-1.1-1.8-2.5-2.7-4.2-2.8" /></>),
    arrow: (<><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>),
    calendar: (<><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M16 3v4M8 3v4M3 10h18" /></>),
    book: (<><path d="M4 5.5A3.5 3.5 0 0 1 7.5 2H12v17H7.5A3.5 3.5 0 0 0 4 22V5.5Z" /><path d="M20 5.5A3.5 3.5 0 0 0 16.5 2H12v17h4.5A3.5 3.5 0 0 1 20 22V5.5Z" /></>),
    check: <path d="m5 12 4 4L19 6" />,
    clock: (<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>),
    flag: (<><path d="M5 21V4" /><path d="M5 5c4-3 7 3 12 0v9c-5 3-8-3-12 0" /></>),
    game: (<><path d="M8 8h8a5 5 0 0 1 4.8 6.5l-1 3.2a2 2 0 0 1-3.3.8L14 16h-4l-2.5 2.5a2 2 0 0 1-3.3-.8l-1-3.2A5 5 0 0 1 8 8Z" /><path d="M8 11v4M6 13h4M16.5 12.5h.01M18.5 14.5h.01" /></>),
    heart: <path d="M20.8 4.6a5.4 5.4 0 0 0-7.6 0L12 5.8l-1.2-1.2a5.4 5.4 0 0 0-7.6 7.6l1.2 1.2L12 21l7.6-7.6 1.2-1.2a5.4 5.4 0 0 0 0-7.6Z" />,
    instagram: (<><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17.5 6.5h.01" /></>),
    lotus: (<><path d="M12 20c-5-2-7-6-6-10 3 0 5 1 6 4 1-3 3-4 6-4 1 4-1 8-6 10Z" /><path d="M12 14c-3-3-3-7 0-10 3 3 3 7 0 10ZM4 20h16" /></>),
    mail: (<><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m4 7 8 6 8-6" /></>),
    menu: (<><path d="M4 7h16M4 12h16M4 17h16" /></>),
    palette: (<><path d="M12 3a9 9 0 1 0 0 18h1.5a2 2 0 0 0 0-4H12a1.5 1.5 0 0 1 0-3h3a6 6 0 0 0 0-12h-3Z" /><path d="M7.5 9h.01M9.5 5.8h.01M14 5.5h.01M17 8h.01" /></>),
    phone: <path d="M21 16.5v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 3 5.2 2 2 0 0 1 5 3h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.4 2.1L9 11a16 16 0 0 0 4 4l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2.5Z" />,
    play: <path d="m9 7 8 5-8 5V7Z" />,
    puppet: (<><path d="M7 4v5M17 4v5M4 4h16" /><path d="M5 13c0-3 3-5 7-5s7 2 7 5v3c0 3-3 5-7 5s-7-2-7-5v-3Z" /><path d="M9 14h.01M15 14h.01M9 17c2 1 4 1 6 0" /></>),
    school: (<><path d="m3 10 9-6 9 6" /><path d="M5 9v11h14V9M9 20v-6h6v6" /></>),
    shield: (<><path d="M12 22s8-3.5 8-10V5l-8-3-8 3v7c0 6.5 8 10 8 10Z" /><path d="m8.5 12 2.2 2.2 4.8-5" /></>),
    speaker: (<><path d="M11 5 6.5 9H3v6h3.5L11 19V5Z" /><path d="M15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12" /></>),
    spark: (<><path d="m12 3 1.4 4.1L17 9l-3.6 1.9L12 15l-1.4-4.1L7 9l3.6-1.9L12 3Z" /><path d="m19 15 .7 2.1L22 18l-2.3.9L19 21l-.7-2.1L16 18l2.3-.9L19 15Z" /></>),
    tiktok: <path d="M15 4v11a4 4 0 1 1-3-3.9M15 4c.7 2.2 2.2 3.5 4.5 3.7" />,
    users: (<><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" /></>),
    whatsapp: (<><path d="M20.5 11.6A8.5 8.5 0 0 1 7.9 19l-4.4 1.5L5 16.2A8.5 8.5 0 1 1 20.5 11.6Z" /><path d="M8.5 8c.5 3.2 2.3 5 5.5 5.5" /></>),
    x: (<><path d="M5 5l14 14M19 5 5 19" /></>),
    youtube: (<><path d="M21 12s0-4-1-5c-1-1-8-1-8-1s-7 0-8 1-1 5-1 5 0 4 1 5 8 1 8 1 7 0 8-1 1-5 1-5Z" /><path d="m10 9 5 3-5 3V9Z" /></>),
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}
