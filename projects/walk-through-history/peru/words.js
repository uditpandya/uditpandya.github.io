// Five cards. The Library of Congress has scanned only the fronts. box = [left, top, right, bottom] as shares of that side.
const none = true, sides = ['The card as it was sold', ''];
export const CARDS = [
  { pic: 'balcony', name: 'The balcony', year: 'No. 60', h: .496, missing: none, sides, marks: [
    { side: 0, box: [.5, .935, .945, .99], words: '“Beautifully carved balcony overlooking an open sewer”', note: 'The first half would sell the card. Somebody thought the second half was worth adding.' },
    { side: 0, box: [.14, .915, .41, .99], words: '“Columbia”', note: 'Somebody has written this underneath in pencil. The card says Cuzco, Peru. Colombia is another country, and it is not spelled like that.' }] },
  { pic: 'market', name: 'The market', year: 'No. 53', h: .496, missing: none, sides, marks: [
    { side: 0, box: [.5, .935, .945, .99], words: '“Selling potatoes in their native land”', note: 'This is a joke that is also true.' },
    { side: 0, box: [.5, .935, .535, .965], words: '“(53)”', note: 'These cards were numbered to be looked at in order, like stops on a tour. The fountain is 54.' }] },
  { pic: 'men', name: 'Four men', year: 'No. 2079', h: .492, missing: none, sides, marks: [
    { side: 0, box: [.5, .94, .945, .995], words: '“Descendants of the Incas, who ruled Peru before the Spanish conquest”', note: 'None of these words is a name, and none of them says what the four men did all day.' }] },
  { pic: 'room', name: 'The drawing room', year: 'No. 58', h: .495, missing: none, sides, marks: [
    { side: 0, box: [.5, .935, .945, .99], words: '“Drawing-room of a wealthy citizen”', note: 'He gets no name either. But look at the difference: for him the card describes what he owned.' }] },
  { pic: 'fort', name: 'The fortress', year: 'Copyright 1907', h: .494, missing: none, sides, marks: [
    { side: 0, box: [.5, .93, .945, .99], words: '“The fort where native chiefs held off the 16th century Spaniards”', note: 'They held them off for a while. The card stops there, and does not say who won.' },
    { side: 0, box: [.935, .22, .99, .74], words: '“New York, U. S. A. 725-727 Broadway”', note: 'This is where the card came from. The men in the picture may never have seen it.' }] }
];
export const START = 0;
