// Five cards. Four have their real backs; the fifth is the same card in a mirror. box = [left, top, right, bottom] as shares of that side.
export const CARDS = [
  { pic: 'pajamas', name: 'The doctor', year: 'No. 1009', h: .497, marks: [
    { side: 0, box: [.49, .88, .935, .95], words: '“Bound for the Ferry”', note: 'Two men pull a trunk through a park on a rope. A black dog is more interested in the grass.' },
    { side: 1, box: [.1, .185, .87, .265], words: '“This is the way Dr. Fleming of Los Angeles tells his experience”', note: 'He was in a hotel. He crawled to the door, got out, and stood in the street laughing at fifty men in pajamas.' },
    { side: 1, box: [.1, .735, .87, .82], words: '“Then for the first time I became aware that I was in pajamas myself.”', note: 'He ran back to his room, in the building he had just run out of.' }] },
  { pic: 'street', name: 'The street', year: 'No. 8201', h: .498, marks: [
    { side: 0, box: [.52, .925, .92, .97], words: '“Rent by the great earthquake”', note: 'The ink is green on gray, and nearly gone.' },
    { side: 1, box: [.05, .283, .48, .352], words: '“As if the earth were waving like a field of wheat”', note: 'This is what people who were in the street at the time told the writer.' },
    { side: 1, box: [.05, .735, .48, .805], words: '“Nobody, even here, is yet allowed to build a kitchen fire”', note: 'So the odd shapes along the road are fireplaces, with screens round them against the wind.' }] },
  { pic: 'sweater', name: 'The sweater', year: 'No. 1014', h: .497, marks: [
    { side: 0, box: [.225, .3, .325, .9], words: 'A striped sweater and jeans', note: 'The card calls this a costume. She has lost everything else, it says.' },
    { side: 1, box: [.1, .458, .87, .555], words: '“The wealthy were on the same level with the lowly once more”', note: 'They ran from their hotels with no money and hardly any clothes.' },
    { side: 1, box: [.1, .535, .87, .637], words: '“In overalls and striped sweaters, or in other coarse masculine garb”', note: 'Of everything that happened that week, this was thought worth a card.' }] },
  { pic: 'bread', name: 'The bread line', year: 'No. 1044', h: .497, marks: [
    { side: 0, box: [.485, .905, .935, .985], words: '“Unending Bread Line of Refugees at Ft. Mason”', note: 'It goes back past the tents, and we cannot see where it ends.' },
    { side: 1, box: [.11, .295, .88, .365], words: '“Everybody, rich and poor, had to get in line”', note: 'The second time these cards say so. It seems to have made an impression.' },
    { side: 1, box: [.11, .56, .88, .665], words: '“50,000 loaves were baked before night”', note: 'With police and soldiers standing by, and one loaf each.' }] },
  { pic: 'safes', name: 'The safes', year: 'No. 17', h: .502, flip: ['Hold it up to a mirror', 'Back to the card'], sides: ['The card as it was sold', 'The same card in a mirror'], marks: [
    { side: 0, box: [.41, .925, .82, .98], words: '“Bank safes being guarded”', note: 'The safes lie where they fell, with a guard standing over them. Now look at the sign behind him.' },
    { side: 1, box: [.275, .485, .342, .575], words: '“SAFES”', note: 'On the card the sign is backwards, in both halves. The whole photograph was printed the wrong way round, and sold like that.' }] }
];
export const START = 0;
