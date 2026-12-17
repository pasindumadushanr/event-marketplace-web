import s from "./contact.module.css";

export function Letter() {
  return (
    <svg viewBox="0 0 520 310" className={s.letter} aria-hidden="true">
      <defs>
        <linearGradient id="wine" x2="1" y2="1">
          <stop stopColor="#ae5869"/><stop offset="1" stopColor="#641f36"/>
        </linearGradient>
        <linearGradient id="metal" x2=".9" y2=".6">
          <stop stopColor="#b87a28"/><stop offset=".45" stopColor="#ffe6a1"/>
          <stop offset=".74" stopColor="#d6a253"/><stop offset="1" stopColor="#a06321"/>
        </linearGradient>
        <linearGradient id="paper" x2=".3" y2="1">
          <stop stopColor="#fffdf7"/><stop offset="1" stopColor="#f2d1a1"/>
        </linearGradient>
        <g id="spray" fill="url(#metal)">
          <path d="M0 0Q-63-69-56-175M-28-37Q-75-54-105-93M-52-101Q-22-128-20-159" fill="none" stroke="#ae7530" strokeWidth="1.6"/>
          <path d="M-56-163Q-77-184-50-218Q-39-184-56-163M-54-123Q-94-136-88-172Q-54-155-54-123M-23-143Q-34-181-4-187Q-1-162-23-143M-41-114Q-19-136 1-122Q-16-105-41-114M-44-78Q-76-73-98-122Q-57-113-44-78M-100-87Q-130-96-137-124Q-101-116-100-87M-66-57Q-111-52-124-72Q-94-86-66-57M-33-47Q-40-90-20-101Q-9-70-33-47"/>
        </g>
        <path id="glint" d="M0-14Q1-1 11 0Q1 1 0 14Q-1 1-11 0Q-1-1 0-14" fill="url(#metal)"/>
      </defs>
      <use href="#spray" transform="translate(181 261) rotate(-11) scale(.93)"/>
      <use href="#spray" transform="translate(350 265) scale(-1 1) rotate(-18) scale(.87)"/>
      <g transform="rotate(-6 260 160)">
        <path d="M131 124L247 31Q260 20 273 31L389 124V273H131Z" fill="#602338" stroke="#d2a054" strokeWidth="2"/>
        <g className={s.paper}>
          <rect x="150" y="64" width="220" height="190" rx="6" fill="url(#paper)"/>
          <rect x="157" y="71" width="206" height="176" rx="3" fill="none" stroke="#d6a45a"/>
          <path d="M260 110Q246 94 260 81Q274 94 260 110M258 111Q242 110 240 91Q253 94 258 111M262 111Q278 110 280 91Q267 94 262 111M250 114Q260 117 270 114Q260 125 250 114" fill="#98502c"/>
          <path d="M195 133H325M207 144H313M231 155H289" stroke="#c2965a" strokeWidth="2" strokeLinecap="round"/>
        </g>
        <g stroke="#edc17c" strokeWidth="1.5" strokeLinejoin="round">
          <path d="M131 124L266 211L389 124V273H131Z" fill="url(#wine)"/>
          <path d="M131 273L247 191Q260 182 273 191L389 273Z" fill="url(#wine)"/>
        </g>
        <circle cx="260" cy="202" r="26" fill="#441528" opacity=".35"/>
        <circle cx="260" cy="198" r="25" fill="url(#metal)" stroke="#ffe7b6"/>
        <circle cx="260" cy="198" r="20" fill="none" stroke="#ae7031"/>
        <path d="M260 210C236 194 256 184 260 193C264 184 284 194 260 210" fill="#8c3947"/>
      </g>
      <g className={s.stars}>
        <use href="#glint" x="137" y="52"/><use href="#glint" x="426" y="68"/>
        <use href="#glint" transform="translate(396 40) scale(.58)"/>
        <use href="#glint" transform="translate(53 115) scale(.6)"/>
        <use href="#glint" x="465" y="233"/>
      </g>
    </svg>
  );
}
