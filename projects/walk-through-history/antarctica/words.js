// Four photographs with the words Mawson wrote about them, or about the same thing, in The Home of the Blizzard (1915). box = [left, top, right, bottom] as shares of that side.
const none = true, sides = ['The plate', ''];
export const CARDS = [
  { pic: 'lean', name: 'The wind', year: '1912', h: .62, missing: none, sides, marks: [
    { side: 0, box: [.32, .01, .8, .62], words: '“The art of ‘hurricane-walking’”', note: 'He writes that before they learned it, they went about on their hands and knees.' },
    { side: 0, box: [.76, .7, .91, .88], words: '“Never to go about without crampons on the feet”', note: 'They tried making their own. Nothing held as well as the Swiss ones.' }] },
  { pic: 'blizzard', name: 'The drift', year: '1912', h: .62, missing: none, sides, marks: [
    { side: 0, box: [.03, .57, .97, .97], words: '“Drift so dense that daylight comes through dully”', note: 'Though the sun may be shining, he adds, in a cloudless sky.' },
    { side: 0, box: [.2, .38, .52, .56], words: '“Hurled, screaming through space at a hundred miles an hour”', note: 'These two are out in some of it.' }] },
  { pic: 'landing', name: 'The crane', year: '1912', h: .62, missing: none, sides, marks: [
    { side: 0, box: [.3, 0, .44, .64], words: '“Two of the wireless royal masts”', note: 'That is what the crane was made of. The air-tractor, he says, was by far the most troublesome thing to land.' }] },
  { pic: 'tractor', name: 'The airplane', year: '1912', h: .62, missing: none, sides, marks: [
    { side: 0, box: [.24, .28, .99, .88], words: '“There it unfortunately came to grief”', note: 'He is talking about Adelaide. The two men in it, he says, narrowly escaped death.' }] }
];
export const START = 0;
