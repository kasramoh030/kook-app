import { h } from 'preact';

// All icons are hand-drawn inline SVG symbols (spec forbids ready-made icon libraries).
// Appendix B provides the core set; the rest are drawn in the same 1.75 stroke style.
const SYMBOLS: Record<string, string> = {
  'i-today': '<path d="M5 14c0-4 3-6 7-6s7 2 7 6-3 6-7 6-7-2-7-6zM12 8V3"/><path d="M5 15q7 3 14 0" stroke-dasharray="1.5 2.5" stroke-width="1.25"/>',
  'i-customers': '<path d="M9 4q3 2 6 0l3 3-2 5 1 4H7l1-4-2-5zM12 16v5M8 21h8"/><path d="M9 12h6" stroke-dasharray="1.5 2.5" stroke-width="1.25"/>',
  'i-order': '<path d="M4 12V4h8l8 8-8 8zM8.5 8.5h.01"/><path d="M10 14l4-4" stroke-dasharray="1.5 2.5" stroke-width="1.25"/>',
  'i-calendar': '<path d="M4 6h16v14H4zM8 3v5M16 3v5"/><path d="M5 10h14" stroke-dasharray="1.5 2.5" stroke-width="1.25"/>',
  'i-measure': '<path d="M9 4a6 6 0 100 12a6 6 0 100-12zM9 16h12v-6h-6M9 9v2"/><path d="M12 13h8" stroke-dasharray="1.5 2.5" stroke-width="1.25"/>',
  'i-fabric': '<path d="M7 5h11a2 4 0 010 8H7M7 5a2 4 0 100 8a2 4 0 100-8M9 13v7l11-2v-6"/><path d="M11 17l7-1" stroke-dasharray="1.5 2.5" stroke-width="1.25"/>',
  'i-pattern': '<path d="M8 3h8l4 5-3 2v11H7V10L4 8z"/><path d="M12 5v14" stroke-dasharray="1.5 2.5" stroke-width="1.25"/>',
  'i-alter': '<path d="M5 19l9-9M14 10c-1-4 1-6 4-7-1 2 0 3 3 3-1 3-3 5-7 4"/><path d="M3 14l7 7" stroke-dasharray="1.5 2.5" stroke-width="1.25"/>',
  'i-deposit': '<path d="M5 9h14v7q-7 7-14 0zM12 2a3 3 0 100 6a3 3 0 100-6"/><path d="M7 12h10" stroke-dasharray="1.5 2.5" stroke-width="1.25"/>',
  'i-delivery': '<path d="M12 8V6a2 2 0 10-2-2M12 8l9 7H3zM6 15v6h12v-6"/><path d="M7 18h10" stroke-dasharray="1.5 2.5" stroke-width="1.25"/>',
  'i-reminder': '<path d="M6 17V11a6 6 0 0112 0v6l2 1H4zM10 21h4"/><path d="M9 14h6" stroke-dasharray="1.5 2.5" stroke-width="1.25"/>',
  'i-templates': '<path d="M4 3v17h17zM8 12v4h4z"/><path d="M4 8h3M4 12h2" stroke-dasharray="1.5 2.5" stroke-width="1.25"/>',
  'i-sewing': '<path d="M3 19h18M5 19v-4h9V9H9v3H5V8a3 3 0 013-3h9a2 2 0 012 2v12M7 12v3"/><path d="M7 17h10" stroke-dasharray="1.5 2.5" stroke-width="1.25"/>',
  'i-cut': '<path d="M6 15a3 3 0 100 6a3 3 0 100-6M18 15a3 3 0 100 6a3 3 0 100-6M8 16L17 3M16 16L7 3"/><path d="M3 11h18" stroke-dasharray="1.5 2.5" stroke-width="1.25"/>',
  'i-settings': '<path d="M6 3h12v4H6zM6 17h12v4H6zM8 7v10M16 7v10"/><path d="M8 10l8 2M8 14l8 2" stroke-dasharray="1.5 2.5" stroke-width="1.25"/>',
  'i-add': '<path d="M12 3a9 9 0 100 18a9 9 0 100-18M12 8v8M8 12h8"/><path d="M12 5.5a6.5 6.5 0 11-.1 0" stroke-dasharray="1.5 2.5" stroke-width="1.25"/>',
  // ---- extra icons for the full app ----
  'i-sound': '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9q2 3 0 6M18.5 7q4 5 0 10"/>',
  'i-mute': '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l4 6M21 9l-4 6"/>',
  'i-phone': '<path d="M6 3h3l2 5-2 1a11 11 0 005 5l1-2 5 2v3a2 2 0 01-2 2A16 16 0 014 5a2 2 0 012-2z"/>',
  'i-message': '<path d="M4 5h16v11H9l-5 4z"/>',
  'i-share': '<path d="M12 3v13M8 7l4-4 4 4"/><path d="M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7"/>',
  'i-backup': '<path d="M12 4v8l3-3M12 12l-3-3"/><path d="M5 14v4a2 2 0 002 2h10a2 2 0 002-2v-4"/>',
  'i-restore': '<path d="M12 20v-8l3 3M12 12l-3 3"/><path d="M5 10V6a2 2 0 012-2h10a2 2 0 012 2v4"/>',
  'i-lock': '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',
  'i-bell': '<path d="M6 17V11a6 6 0 0112 0v6l2 1H4zM10 21h4"/>',
  'i-globe': '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  'i-search': '<circle cx="11" cy="11" r="6"/><path d="M16 16l4 4"/>',
  'i-edit': '<path d="M5 19h14M7 15l9-9 3 3-9 9H7z"/>',
  'i-trash': '<path d="M5 7h14M9 7V5h6v2M7 7l1 13h8l1-13"/>',
  'i-close': '<path d="M6 6l12 12M18 6L6 18"/>',
  'i-undo': '<path d="M9 7L5 11l4 4M5 11h8a5 5 0 015 5v1"/>',
  'i-camera': '<rect x="3" y="7" width="18" height="13" rx="2"/><circle cx="12" cy="13" r="3.5"/><path d="M8 7l1.5-3h5L16 7"/>',
  'i-heart': '<path d="M12 20s-7-4.5-9-9a4.5 4.5 0 019-2 4.5 4.5 0 019 2c-2 4.5-9 9-9 9z"/>',
  'i-check': '<path d="M5 12l5 5 9-11"/>',
  'i-chevron': '<path d="M9 6l6 6-6 6"/>',
  'i-back': '<path d="M15 6l-6 6 6 6"/>',
  'i-image': '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="9" r="2"/><path d="M3 17l5-5 4 4 3-3 6 6"/>'
};

export function IconDefs() {
  return (
    <svg width="0" height="0" style="position:absolute;pointer-events:none" aria-hidden="true" focusable="false">
      {Object.entries(SYMBOLS).map(([id, body]) => (
        <symbol id={id} viewBox="0 0 24 24" fill="none" stroke="currentColor"
          stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"
          dangerouslySetInnerHTML={{ __html: body }} />
      ))}
    </svg>
  );
}

export function Icon({ name, cls }: { name: string; cls?: string }) {
  return <svg class={cls} viewBox="0 0 24 24" aria-hidden="true"><use href={`#${name}`} /></svg>;
}
