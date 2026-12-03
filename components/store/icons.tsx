export const WhatsAppIcon = ({ className = "h-5 w-5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
    <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.88-.79-1.48-1.76-1.66-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.08.15.2 2.1 3.2 5.08 4.49.71.3 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.31l-.34-.2-3.57.93.96-3.48-.23-.36a9.42 9.42 0 0 1-1.44-5.02c0-5.2 4.24-9.44 9.45-9.44 2.52 0 4.9.99 6.68 2.77a9.38 9.38 0 0 1 2.76 6.68c0 5.2-4.24 9.44-9.44 9.44M20.08 3.9A11.32 11.32 0 0 0 12.05.56C5.8.56.7 5.65.7 11.92c0 2 .52 3.95 1.52 5.67L.6 23.44l5.98-1.57a11.34 11.34 0 0 0 5.43 1.38h.01c6.26 0 11.35-5.09 11.36-11.35 0-3.04-1.18-5.89-3.32-8.03" />
  </svg>
);

export const InstagramIcon = ({ className = "h-5 w-5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden>
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
  </svg>
);

/** small hand-drawn sprig used as a decorative divider */
export const Sprig = ({ className = "h-6 w-16" }: { className?: string }) => (
  <svg viewBox="0 0 80 24" className={className} fill="none" stroke="currentColor" strokeWidth={1.2} strokeLinecap="round" aria-hidden>
    <path d="M4 12 H76" />
    <path d="M20 12 C 24 6 30 5 34 6 C 30 8 26 11 20 12 Z" fill="currentColor" fillOpacity=".15" />
    <path d="M30 12 C 34 18 40 19 44 18 C 40 16 36 13 30 12 Z" fill="currentColor" fillOpacity=".15" />
    <path d="M44 12 C 48 6 54 5 58 6 C 54 8 50 11 44 12 Z" fill="currentColor" fillOpacity=".15" />
    <circle cx="66" cy="12" r="2.4" fill="currentColor" />
  </svg>
);
