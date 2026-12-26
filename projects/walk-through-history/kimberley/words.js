// Five cards. The Rijksmuseum shows only the fronts. box = [left, top, right, bottom] as shares of that side.
const none = true, sides = ['The card as it was sold', ''];
export const CARDS = [
  { pic: 'handful', name: 'The handful', year: 'No. 151', h: 0.494, missing: none, sides, marks: [
    { side: 0, box: [.43, .945, .93, 1], words: '“A mere handful of earth, $30,000 worth of rough diamonds”', note: 'The price is there so that you will look at the picture again. It works.' },
    { side: 0, box: [.945, .09, .985, .92], turn: -90, words: '“Works and Studios, Arlington, N.J.”', note: 'This is where the cards were made. The other end of the card lists New York, London, Toronto, and Ottawa in Kansas.' }] },
  { pic: 'gun', name: 'The gun', year: 'No. 153', h: 0.496, missing: none, sides, marks: [
    { side: 0, box: [.435, .945, .93, 1], words: '“the wonderful gun made by an American engineer in 22 days”', note: 'The buyers were American, so the engineer’s country is on the card. His name, George Labram, is not, and nor is the fact that he was dead.' }] },
  { pic: 'train', name: 'The train', year: '1900', h: 0.496, missing: none, sides, marks: [
    { side: 0, box: [.495, .945, .9, 1], words: '“First train of refugees out of Kimberley after the siege”', note: 'It does not say who they are, or where they are going, or who had to wait for the second train.' }] },
  { pic: 'compound', name: 'The compound', year: 'No. 148', h: 0.496, missing: none, sides, marks: [
    { side: 0, box: [.435, .945, .945, 1], words: '“Among the African Employees, rest hour”', note: 'Every word of this is true. You would never guess from it that they were not allowed out.' }] },
  { pic: 'village', name: 'The village', year: 'No. 164', h: 0.496, missing: none, sides, marks: [
    { side: 0, box: [.43, .94, .91, .985], words: '“Thatanchu, a Barolong Village, Orange River Colony”', note: 'The country has its new British name. The place has been spelled by somebody who had only heard it.' }] }
];
export const START = 0;
