// Five cards, front and back. The dark backs have been lightened so that they can be read. box = [left, top, right, bottom] as shares of that side. turn = degrees to bring it level.
export const CARDS = [
  { pic: 'rope', name: 'The rope', year: 'Card 18', h: 0.499, turn: 90, marks: [
    { side: 1, box: [.236, .1, .288, .9], turn: 90, words: '“not recommended for stout, elderly ladies with troublesome nerves!”', note: 'The people who bought these cards were sitting at home, and the writer knew it.' },
    { side: 1, box: [.103, .1, .143, .9], turn: 90, words: '“it is only for local travel!”', note: 'Tourists had a road. The rope was for the people who lived there.' }] },
  { pic: 'milk', name: 'The milk', year: 'Card 39', h: 0.497, marks: [
    { side: 1, box: [.5, .395, .95, .87], words: '“Laitier natif”', note: 'The front calls him a Bhutanese milkman. The back gives the title again in six languages, and in every one of them he is only a native.' },
    { side: 1, box: [.06, .545, .505, .675], words: '“a bad temper, and a relentless antipathy to Europeans”', note: 'This is about the yak. A few lines later it is rude about the people instead.' }] },
  { pic: 'bullock', name: 'The water carrier', year: 'No. 12516', h: 0.491, marks: [
    { side: 1, box: [.085, .715, .51, .85], words: '“his beautiful eye seems to indicate that he understands what a valuable public servant he is”', note: 'Somebody looked at this photograph for a long time, and wrote about the bullock.' },
    { side: 1, box: [.31, .13, .69, .205], words: '“A Water Carrier”', note: 'It is on the front and on the back. His name is on neither.' }] },
  { pic: 'well', name: 'The well', year: 'Card 57', h: 0.498, turn: 90, marks: [
    { side: 1, box: [.108, .1, .162, .9], turn: 90, words: '“drops of his divine perspiration are still a part of its contents!”', note: 'You can hear the writer enjoying that. To the people on the steps it was the reason for coming.' },
    { side: 1, box: [.314, .1, .348, .9], turn: 90, words: '“in any case he will make a money offering”', note: 'The card takes you through it step by step: wash, sip, pray, dry off, pay.' }] },
  { pic: 'hooghly', name: 'The river', year: 'Card 43', h: 0.499, marks: [
    { side: 1, box: [.055, .375, .5, .45], words: '“one hair left above water might bring spiritual disaster”', note: 'So you held your nose, the card says, and went right down.' },
    { side: 1, box: [.5, .29, .95, .335], words: '“The ocean-liners are below the bridge.”', note: 'The water from the mountains has got to where the big ships are.' }] }
];
export const START = 0;
