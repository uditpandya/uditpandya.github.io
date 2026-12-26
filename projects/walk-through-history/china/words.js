// Four cards with their printed words, two of them not in the circle. Te Papa shows only the fronts. box = [left, top, right, bottom] as shares of that side.
const none = true, sides = ['The card as it was sold', ''];
export const CARDS = [
  { pic: 'canal', name: 'The canal', year: 'No. 22', h: 0.496, missing: none, sides, marks: [
    { side: 0, box: [.5, .94, .95, 1], words: '“The picturesque Land of Confucius”', note: 'That is all of China, in five words, to sell a photograph of people doing their washing.' },
    { side: 0, box: [.75, .963, .94, 1], words: '“Copyright 1900 by Strohmeyer & Wyman”', note: 'A firm that Underwood & Underwood also used. James Ricalton, who took the picture, is not mentioned.' }] },
  { pic: 'camels', name: 'The camels', year: 'No. 72', h: 0.5, missing: none, sides, marks: [
    { side: 0, box: [.495, .935, .93, .985], words: '“One of the typical ‘freight trains’ of China”', note: 'There was a real railroad too, until the Boxers tore it up that summer. The men on the right in the flat caps are foreign soldiers, by the look of them, and the card does not mention them either.' }] },
  { pic: 'market', name: 'The market', year: 'No. 76', h: 0.498, missing: none, sides, marks: [
    { side: 0, box: [.5, .94, .935, 1], words: '“on Kaiser Street”', note: 'People who lived there called it Qianmen Street. The Germans had only just moved in.' },
    { side: 0, box: [.57, .935, .72, 1], words: '“Ma...n Ch...se”', note: 'Something has rubbed the card here, and taken half of “Markets in Chinese” with it.' }] },
  { pic: 'cart', name: 'The cart', year: 'No. 85', h: 0.493, missing: none, sides, marks: [
    { side: 0, box: [.51, .945, .945, 1], words: '“Typical springless, seatless Chinese Coach”', note: 'It tells you two things that the cart has not got. It leaves out the one thing it has: a dark cross on the side, which looks like a red one. It may have been working as an ambulance.' }] }
];
export const START = 0;
