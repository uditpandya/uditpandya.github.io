// Four small characters, one per answer, all from the same family as the ghost: cream body, dark eyes, tongue out.
// Drawn once here and used on the page (chips, card, end of a run) and in the 3D view, where they pop out of the slab you licked.
const INK = '#0A1020', CREAM = '#F6F3EC', PINK = '#F27A96';
export const FACES = {
  // Yes, you can: delighted.
  yes: `<circle cx="56" cy="68" r="46" fill="${CREAM}"/><path d="M30 60q9-13 18 0M64 60q9-13 18 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    <circle cx="27" cy="75" r="7" fill="${PINK}" opacity=".45"/><circle cx="85" cy="75" r="7" fill="${PINK}" opacity=".45"/><path d="M37 74h38a19 19 0 0 1-38 0Z" fill="${INK}"/><ellipse cx="56" cy="87" rx="10" ry="6" fill="${PINK}"/>
    <path d="M95 3l4 11 11 4-11 4-4 11-4-11-11-4 11-4Z" fill="#7FB2FF"/>`,
  // Maybe not the best idea: queasy, and sweating about it.
  maybe: `<path d="M56 20c27 0 45 20 45 47 0 29-18 47-45 47S11 96 11 67c0-27 18-47 45-47Z" fill="${CREAM}"/><circle cx="38" cy="61" r="9" fill="${INK}"/><circle cx="73" cy="59" r="6" fill="${INK}"/><circle cx="41" cy="58" r="3" fill="#fff"/>
    <path d="M25 46l20-8M64 42l18 7" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M35 89q7-9 14 0t14 0 14 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    <circle cx="25" cy="79" r="7" fill="#35B5A8" opacity=".5"/><circle cx="87" cy="79" r="7" fill="#35B5A8" opacity=".5"/><path d="M97 5c6 9 9 14 9 18a9 9 0 0 1-18 0c0-4 3-9 9-18Z" fill="#35B5A8"/>`,
  // Please don't do that: singed, with a plaster on its tongue.
  dont: `<circle cx="56" cy="62" r="44" fill="${CREAM}"/><path d="M28 46l16 9-16 9M84 46l-16 9 16 9" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <ellipse cx="56" cy="79" rx="13" ry="8" fill="${INK}"/><rect x="46" y="77" width="20" height="42" rx="10" fill="${PINK}"/><path d="M50 99l12 9M62 99l-12 9" fill="none" stroke="#FFD23F" stroke-width="4" stroke-linecap="round"/>
    <path d="M101 0 88 21h8l-4 15 16-22h-9Z" fill="#FFD23F"/>`,
  // See you on the other side: the ghost.
  dead: `<path d="M8 116V56a48 48 0 0 1 96 0v60q-12-19-24 0-12-19-24 0-12-19-24 0-12-19-24 0Z" fill="${CREAM}"/><ellipse cx="39" cy="52" rx="8" ry="11" fill="${INK}"/><ellipse cx="73" cy="52" rx="8" ry="11" fill="${INK}"/>
    <circle cx="42" cy="48" r="2.6" fill="#fff"/><circle cx="76" cy="48" r="2.6" fill="#fff"/><rect x="46" y="78" width="20" height="28" rx="10" fill="${PINK}"/>`,
};
// For the page: an inline picture. For the 3D view: an address a texture can be drawn from.
export const face = (tier, cls = 'mug') => `<svg class="${cls}" viewBox="0 0 112 124" aria-hidden="true">${FACES[tier]}</svg>`;
export const faceUrl = tier => 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="224" height="248" viewBox="0 0 112 124">${FACES[tier]}</svg>`);
