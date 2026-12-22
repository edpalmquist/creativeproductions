// The gaps between overlapping shapes are transparent so the linework also
// holds up when the page is shown in one of the alternate colorways.
const illustrations = [
  <g key="estimate">
    <path d="M21 59H10a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h26l10 10v8m0 29v5a2 2 0 0 1-2 2h-6" />
    <path d="M36 5v10h10Z" fill="currentColor" />
    <path d="M25 16q-1.5-2-5-2c-6.6 0-6.6 6.3 0 7.5s6.6 7.5 0 7.5q-3.5 0-5-2m5-16v21M32 21h7m-7 7h5M15 38h16m-16 7h9" />
    <g transform="translate(26 58) rotate(-45)">
      <path d="M0 0l10-5h29a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H10Z" />
      <path d="M0 0l10-5V5ZM33-5h6a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-6Z" fill="currentColor" />
    </g>
  </g>,
  <g key="scout">
    <path d="M3 19V9h10m41 0h7v10m0 26v10H51m-38 0H3V45" />
    <path d="M8 42l16-20 12 15m9-3 4-5 8 10M18 30l5 2 4-2 5 2" />
    <path d="M9 47c11 0 18-5 28-5s15 4 19 4m-24 3c5-1 11-1 15 0" />
    <circle fill="currentColor" stroke="none" cx="13" cy="22" r="4.25" />
    <path fill="currentColor" fillRule="evenodd" stroke="none"
      d="M40 32c-3-4-11-11-11-18a11 11 0 0 1 22 0c0 7-8 14-11 18Zm0-13.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 1 0 0 9Z" />
  </g>,
  <g key="camera">
    <path d="M17 16v-6a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2v6M11 20H4v14h7m29-13h9v12h-9m5-12v12" />
    <rect x="11" y="16" width="29" height="22" rx="2" />
    <path fill="currentColor" d="M49 20l11-5v24l-11-5Z" />
    <path fill="currentColor" stroke="none" d="M17 25l4-2v8l-4 2Zm6-1 5-2v9l-5 2Zm7-1 5-2v10l-5 2Z" />
    <path d="M19 38v5h13v-5m-9 5L13 59m13-16v16m3-16 10 16" />
  </g>,
  <g key="radio">
    <path d="M16 19V7a2.5 2.5 0 0 1 5 0v12m8 0v-6h8v6M12 27H9v10h3" />
    <rect x="12" y="19" width="31" height="40" rx="4" />
    <rect x="18" y="25" width="19" height="8" rx="1" />
    <path d="M18 40h19m-19 5h19m-19 5h19" />
    <path fill="currentColor" stroke="none" d="M18 25h12v8H18Z" />
    <path d="M47 11a6 6 0 0 1 0 8m5-11.5a12 12 0 0 1 0 15M57 4a18 18 0 0 1 0 22" />
  </g>,
];

export function ServiceArt({ index }) {
  return <svg viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor"
    strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    {illustrations[index]}
  </svg>;
}
