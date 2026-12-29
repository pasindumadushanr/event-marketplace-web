export const agendaDesigns = {
  basic: "Basic",
  lotus: "Gold Lotus",
  lace: "Gold Lace",
  vine: "Rose Vine",
};
export type AgendaDesign = keyof typeof agendaDesigns;

// The same transparent layer is used in the editor, print and downloads.
const petals = Array.from({length:16}, (_,i)=>`
  <g transform="rotate(${i*22.5})">
    <path d="M0 0Q-66 -110 0 -187Q66 -110 0 0ZM0 -50Q-48 -111 0 -171Q48 -111 0 -50ZM0 -71Q-27 -116 0 -147Q27 -116 0 -71Z"/>
    <circle cy="-118" r="4" fill="#b37a21"/>
  </g>`).join("");
const lotus = `<g stroke="#b37a21" stroke-width="2" fill="none">${petals}
  <circle r="185" stroke-dasharray="1 6" stroke-width="3"/>
  <circle r="190"/><circle r="75"/><circle r="80" stroke-dasharray="2 4"/></g>`;
// Keep the ornaments within the outer 7.5% of the page, outside the text area.
const lace = `<g stroke="#b58236" fill="none">
  <path d="M0 -328V-70 M0 -38V-29 M0 29V38 M0 70V328"/>
  <path d="M0 -65 Q-13 -51 0 -39 Q13 -51 0 -65Z M0 65 Q-13 51 0 39 Q13 51 0 65Z"/>
  <path fill="#b58236" d="M0 -340l3 6-3 6-3-6Z M0 340l3-6-3-6-3 6Z M0 -58l3 6-3 6-3-6Z M0 58l3-6-3-6-3 6Z"/>
  <g transform="scale(.092)">${lotus.replace('stroke-width="2"', 'stroke-width="5"')}</g>
  <circle r="20"/><circle r="3" fill="#b58236"/>
</g>`;
const sprig = `<path d="M0 0 Q-8 -70 0 -180" fill="none" stroke="#97713e"/>
  ${Array.from({length:7},(_,i)=>`<g transform="translate(${i===6?-1:-3} ${-14-i*24}) scale(${i%2?-1:1} 1)">
    <path d="M0 0 Q1 -18 17 -23 Q17 -6 0 0" fill="#859368"/>
    <path d="M0 0 L13 -18" stroke="#fff" stroke-width=".8"/>
    <circle cx="-5" cy="-7" r="2.5" fill="#ab5264"/>
  </g>`).join("")}`;
const vine = `${sprig}<g transform="rotate(180)">${sprig}</g>
  ${Array.from({length:6},(_,i)=>`<ellipse cy="-8" rx="5" ry="8" transform="rotate(${60*i})" fill="#b56473" stroke="#fff"/>`).join("")}
  <circle r="4" fill="#b6863f"/>`;
export function agendaArt(design:AgendaDesign="basic", thumbnail=false){
  if(design==="basic") return "";
  const center=design==="lotus";
  const motif=design==="lace"?lace:vine;
  const art=center?`<g transform="translate(397 500) scale(1.15)">${lotus}</g>`:
    [thumbnail?140:41,thumbnail?654:753].map(x=>`<g transform="translate(${x} 500) scale(${thumbnail?'4 1.3':'1'})">${motif}</g>`).join("");
  const opacity=thumbnail?1:center?0.075:0.72;
  return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="794" height="1000" viewBox="0 0 794 1000"><g opacity="${opacity}">${art}</g></svg>`);
}
