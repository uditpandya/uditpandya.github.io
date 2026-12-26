// Three pieces of writing found inside the photographs. box = [left, top, right, bottom] as shares of that side.
const none = true, sides = ['A piece of the plate', ''];
export const CARDS = [
  { pic: 'nugget', name: 'The label', year: '1872–76', h: .5, missing: none, sides, marks: [
    { side: 0, box: [.18, .56, .41, .62], words: '“Weight : 630 lbs”', note: 'That is all of it, with the rock. A little less than a third was gold.' },
    { side: 0, box: [.18, .7, .41, .765], words: '“Value £12,000..”', note: 'The price is on the picture, in the same hand as the height and the width.' }] },
  { pic: 'ballarat', name: 'The doctor', year: 'About 1872', h: .5, missing: none, sides, marks: [
    { side: 0, box: [.485, .275, .63, .355], words: '“Bottrell’s Medico Electro Galvanic Establishment”', note: 'Five words of promise over one front door. Galvanic means that a battery is involved.' },
    { side: 0, box: [.18, .44, .23, .56], words: 'Somebody who did not stand still', note: 'They walked across the street while the lens was open. The street is sharp, and they are a smear.' },
    { side: 0, box: [.58, .6, .645, .78], words: 'And another', note: 'By the white fence. The feet stayed in one place long enough to be recorded. The rest of the person did not.' }] },
  { pic: 'hotel', name: 'The hotel', year: '1872', h: .5, missing: none, sides, marks: [
    { side: 0, box: [.23, .18, .58, .255], words: '“Home Rule Hotel”', note: 'Home rule was what the Irish wanted from Britain. We have not found out who chose it as the name of a goldfield.' },
    { side: 0, box: [.31, .285, .475, .365], words: 'A name, half gone', note: 'It starts with an S. On both sides of it something older shows through, as if one owner had been painted over another.' }] }
];
export const START = 0;
