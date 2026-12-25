// The writing on the nine cards. box = [left, top, right, bottom] as shares of that side. turn = degrees to bring it level. start = the card shown first.
export const CARDS = [
  { pic: 'bombay', name: 'Bombay', year: 'Card 2', h: .506, turn: 90, marks: [
    { side: 0, box: [.5, .925, .94, .99], words: 'The most magnificent railway station in the world', note: 'The front of every card sells the view. The back tells you what to think about it.' },
    { side: 1, box: [.268, .11, .322, .87], turn: 90, words: '“passengers in those cars sit on the floor”', note: 'Third class, on trains leaving a station that cost $1,500,000. “Of course”, says the card.' }] },
  { pic: 'lahore', name: 'Lahore', year: 'Card 16', h: .501, turn: 90, marks: [
    { side: 0, box: [.49, .92, .94, .985], words: 'Rival pot-sellers', note: 'The three men are sitting shoulder to shoulder. The word “rival” is the publisher’s.' },
    { side: 1, box: [.41, .11, .51, .885], turn: 90, words: '“because of the contamination of your touch”', note: 'The writer is explaining caste to an American reader, and lets the reader feel it for one sentence.' }] },
  { pic: 'srinagar', name: 'Srinagar', year: 'Card 25', h: .502, turn: 90, marks: [
    { side: 1, box: [.655, .12, .697, .895], turn: 90, words: '“not over $2 per week”', note: 'The front calls the two of them humble and patient. The back says what patience paid, and that the son earned still less.' },
    { side: 1, box: [.596, .12, .652, .895], turn: 90, words: '“all the way from $50 to $4,000”', note: 'What one of these shawls had cost to buy. Queen Victoria, the card adds, gave them away as presents.' }] },
  { pic: 'simla', name: 'Simla', year: 'Card 30', h: .504, turn: 90, marks: [
    { side: 1, box: [.303, .11, .386, .885], turn: 90, words: '“hire a couple of these picturesque fellows to serve as our horses”', note: 'Seven rupees a month each. It is printed as a travel tip.' },
    { side: 1, box: [.374, .11, .42, .885], turn: 90, words: '“at a cost of $500 to $8,000”', note: 'The next sentence. This is the rent of a villa for one summer.' }] },
  { pic: 'darjeeling', name: 'Darjeeling', year: 'Card 38', h: .504, turn: 90, marks: [
    { side: 0, box: [.5, .92, .945, .985], words: 'Who would not be a man in India?', note: 'The joke is on the front, under the picture, where nobody could miss it.' },
    { side: 1, box: [.315, .1, .4, .87], turn: 90, words: '“Do not fancy that these maids and matrons feel themselves ill-used”', note: 'The writer expected the reader to be troubled by this, and has an answer ready.' },
    { side: 1, box: [.572, .1, .64, .87], turn: 90, words: '“See how young some of the damsels are”', note: 'It tells you where to look for the youngest: the nearer one, in the farther row.' }] },
  { pic: 'calcutta', name: 'Calcutta', year: 'Card 42', h: .501, turn: 90, marks: [
    { side: 0, box: [.5, .92, .945, .985], words: 'Welcome fellows in thirsty India', note: 'Welcome to whom? The carriages on this road, the back explains, belong to British residents out for a drive.' },
    { side: 1, box: [.528, .115, .602, .885], turn: 90, words: '“would feel degraded by the offer of a particle of food which you had handled”', note: 'Here the card turns round. For once it is the traveler who is not good enough.' }] },
  { pic: 'lucknow', name: 'Lucknow', year: 'Card 63', h: .502, turn: 90, marks: [
    { side: 0, box: [.49, .92, .94, .985], words: 'torn by mutineers’ guns', note: 'One word, “mutineers”, settles whose side the card is on.' },
    { side: 1, box: [.6, .1, .64, .875], turn: 90, words: '“the lives of almost five hundred British soldiers”', note: 'The only count of the dead on this card. There is no figure for Indians.' }] },
  { pic: 'agra', name: 'Agra', year: 'Card 65', h: .505, turn: 90, marks: [
    { side: 1, box: [.474, .105, .53, .88], turn: 90, words: '“this is only the gateway”', note: 'The card admires it, measures it, and then admits it is the wrong building.' },
    { side: 1, box: [.217, .105, .315, .88], turn: 90, words: '“no European ventures out at midday”', note: 'In summer it reaches 110 degrees here. The drivers, says the card, were born to it and do not mind.' }] },
  { pic: 'delhi', name: 'Delhi', year: 'Card 80', h: .503, turn: 90, marks: [
    { side: 0, box: [.49, .92, .94, .985], words: 'Marvels of richness and grandeur', note: 'The last stop on this walk, and the grandest thing in the box.' },
    { side: 1, box: [.22, .105, .304, .88], turn: 90, words: '“picturesque enough to western eyes”', note: 'This is the crowd. In the next line the card asks you to look at the elephants instead.' },
    { side: 1, box: [.658, .105, .714, .88], turn: 90, words: '“in many cases worth $100,000”', note: '“Sometimes even more”, it adds. The jewels on one prince. The famine that ended two years before is not on the card.' }] }
];
export const START = 4;
