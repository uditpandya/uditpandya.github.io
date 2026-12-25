// The second walk: nine cards from one boxed tour, in the order they were numbered. `at` is a place in the photograph, [across, down] from its top left corner, 0 to 1.
// Captions say only what the picture shows, what the card itself says, or what a source listed on the page says.
const BPL = id => `https://ark.digitalcommonwealth.org/ark:/50959/${id}`, who = 'James Ricalton for Underwood & Underwood, New York', kept = 'Boston Public Library';
export const WALK = { name: 'India: the tour that was sold', short: 'India', other: { name: 'America: from slavery to freedom', url: '/projects/walk-through-history/' }, last: 'Walk through America, 1860 to 1900' };
export const ROOMS = [
  { id: 'bombay', pic: 'bombay', year: 'Card 2', name: 'Bombay', place: 'Bombay, now Mumbai, on a card dated 1903', title: 'The tour starts at the station', at: [.56, .55],
    text: 'In 1903 you could buy India in a box: a hundred cards, a viewer, a guidebook and maps. This is card 2. The back tells you which way you are facing, as if you had just stepped off a train.',
    spots: [
      { at: [.64, .69], zoom: .5, name: 'The driver', text: 'He sits out on the pole, close behind his bullocks, while the awning covers the people he is driving.' },
      { at: [.89, .655], zoom: .42, side: -.1, name: 'The passengers', text: 'One wears a dark coat, one wears white. The card calls the cart a cab, and has more to say about the bullocks than about the people in it.' },
      { at: [.625, .52], zoom: .6, low: 0, name: 'The way in', text: 'The card says this station cost $1,500,000. It adds that the third-class carriages are bare, and that passengers in them sit on the floor.' },
      { at: [.2, .7], zoom: .46, name: 'The man who looked back', text: 'He is standing in the road, turned toward the camera. The card calls the men coming and going “average tradesmen and servants”.' },
    ], card: 'The most magnificent railway station in the world', who, kept, url: BPL('sq87dk157') },
  { id: 'lahore', pic: 'lahore', year: 'Card 16', name: 'Lahore', place: 'Lahore, now in Pakistan', title: 'The pot market', at: [.5, .52],
    text: 'Three men sit in front of what they sell, and look straight at you. The card calls them rivals, and says their pots are bargains for thrifty housewives.',
    spots: [
      { at: [.42, .5], zoom: .4, name: 'The man in the middle', text: 'He is kneeling, his hands on his thighs, looking straight into the lens.' },
      { at: [.13, .43], zoom: .42, side: .12, name: 'Brass', text: 'Stacked, shining, and dearer than clay. The card says brass has an advantage here: whoever has drunk from it, it can be scoured with sand and made clean.' },
      { at: [.76, .82], zoom: .5, low: 0, name: 'Clay', text: 'A few cents each. The card warns its reader that a Hindu host would have to break a clay bowl once a foreigner had touched it.' },
      { at: [.62, .39], zoom: .4, name: 'In the shade', text: 'Five more men are sitting under the thatch, one of them looking back over his shoulder at us.' },
    ], card: 'Rival pot-sellers in the chatty market', who, kept, url: BPL('sq87dj79k') },
  { id: 'srinagar', pic: 'srinagar', year: 'Card 25', name: 'Srinagar', place: 'Srinagar, Kashmir', title: 'A father, a son and an owner', at: [.47, .45],
    text: 'Shawls from looms like this one had sold for between $50 and $4,000. The card says the man at this loom earns not over $2 a week, and his son still less.',
    spots: [
      { at: [.3, .33], zoom: .34, name: 'The boy', text: 'His eyes are on the cloth. The card says of him only that he is the son, and that he is paid less than his father.' },
      { at: [.42, .44], zoom: .36, low: -.05, name: 'Four hands', text: 'They work side by side, over a fringe of small wooden bobbins. The card says each holds wool of a different color.' },
      { at: [.52, .24], zoom: .74, low: -.12, name: 'The man standing', text: 'The one in the white turban owns the workshop. He is the only person in the room who is not working.' },
      { at: [.52, .9], zoom: .46, low: -.05, name: 'A bare foot', text: 'Nearly 30,000 people here had once lived by this trade. Fashion in Europe changed after 1870, famine followed, and by the time of this card it was almost gone.' },
    ], card: 'Humble shawl-weavers patiently creating wonderful harmonies', who, kept, url: BPL('sq87dj32p') },
  { id: 'simla', pic: 'simla', year: 'Card 30', name: 'Simla', place: 'Simla, now Shimla, in the Himalayan foothills', title: 'Church, at 7,116 feet', at: [.5, .6],
    text: 'Every summer the British government of India left the heat and ruled from this hill town. A crowd has gathered at the church door. Look at who is dressed for church, and who is standing beside the rickshaws.',
    spots: [
      { at: [.62, .76], zoom: .42, name: 'White tunics, dark sashes', text: 'These are the rickshaw men. The card says a visitor could hire a couple of them “to serve as our horses”, for $3.50 a month each.' },
      { at: [.225, .74], zoom: .38, side: .14, name: 'A child in a wide hat', text: 'Beside two women whose skirts reach the ground. The card says a villa here cost $500 to $8,000 for the season.' },
      { at: [.29, .6], zoom: .42, name: 'The church porch', text: 'The people in the archway wear black, or long pale dresses. The card says one person in ten in Simla was British.' },
      { at: [.12, .9], zoom: .42, side: .14, low: -.05, name: 'Waiting', text: 'An empty rickshaw, and four men in matching turbans beside it.' },
    ], card: 'Before Christ Church, at Simla', who, kept, url: BPL('sq87dj14r') },
  { id: 'darjeeling', pic: 'darjeeling', year: 'Card 38', name: 'Darjeeling', place: 'Darjeeling, in the Himalayan foothills', title: 'Who built the road', at: [.55, .55],
    text: 'The card counts twenty women on the ropes of this iron roller. They are pressing the stones flat so that carriages can reach the best views. Printed underneath is a joke: “Who would not be a man in India?”',
    spots: [
      { at: [.43, .6], zoom: .32, name: 'The one nearest to us', text: 'The card points her out, to show how young some of them are. It does not wonder why she is here.' },
      { at: [.3, .48], zoom: .4, side: .1, name: 'The men at the fence', text: 'This is what the joke is about. The card says the women are “frankly glad to have the chance” to pull.' },
      { at: [.43, .73], zoom: .4, low: 0, name: 'The roller', text: 'The card calls it heavy, and says the women are five times as strong as you would suppose. A pale stone sits under it, on the downhill side.' },
      { at: [.71, .53], zoom: .4, name: 'The far end of the rope', text: 'Most of them have turned to face the camera. A man in a cap stands behind the last of them.' },
    ], card: '20-woman team on Darjeeling highway', who, kept, url: BPL('sq87dj436') },
  { id: 'calcutta', pic: 'calcutta', year: 'Card 42', name: 'Calcutta', place: 'Calcutta, now Kolkata, then the capital', title: 'Six men and the dust', at: [.5, .5],
    text: 'Water carriers, called bheestis. All day they fill goatskins at the public tanks and sprinkle the roads, so that the dust settles before the carriages come. This road was a favorite drive of the British.',
    spots: [
      { at: [.83, .55], zoom: .42, side: -.1, low: 0, name: 'A whole goatskin', text: 'It hangs from a strap across his shoulder, and it is full. Look at the neck of it: water is still running out.' },
      { at: [.15, .36], zoom: .38, side: .14, name: 'The man with the white beard', text: 'He is the oldest of them, to look at, and he is carrying the same load.' },
      { at: [.232, .235], zoom: .32, low: 0, name: 'The sign on the lamp', text: 'It says “Keep to the left”. The card asks you to notice that it is in English.' },
      { at: [.33, .4], zoom: .36, name: 'The nearest man', text: 'The card calls them “welcome fellows”. It does not say what they were paid.' },
    ], card: 'Welcome fellows in thirsty India', who, kept, url: BPL('sq87dh936') },
  { id: 'lucknow', pic: 'lucknow', year: 'Card 63', name: 'Lucknow', place: 'The Residency, Lucknow', title: 'A ruin kept as it was', at: [.55, .56],
    text: 'In 1857 Indian soldiers rose against British rule, and for months the British of Lucknow were besieged behind this gate. The British called it a mutiny. Many Indians call it the First War of Independence.',
    spots: [
      { at: [.76, .24], zoom: .42, side: -.08, low: 0, name: 'The holes', text: 'Made by guns, and left on purpose. Forty-five years later the building was being kept as a ruin for visitors to look at.' },
      { at: [.6, .86], zoom: .4, low: -.05, name: 'Two men on the grass', text: 'The card says they are guides, waiting for tourists, ready to tell the story of the siege. It does not say which story they told.' },
      { at: [.475, .65], zoom: .34, name: 'A water carrier', text: 'The same goatskin and the same work, hundreds of miles from Calcutta.' },
      { at: [.38, .44], zoom: .5, low: 0, name: 'Who held the gate', text: 'The card counts almost five hundred British soldiers killed. It gives no number for the Indians, on either side. Some of the soldiers who defended this gate for the British were Indian.' },
    ], card: 'Baillie Gate, torn by mutineers’ guns', who, kept, url: BPL('sq87dj58t') },
  { id: 'agra', pic: 'agra', year: 'Card 65', name: 'Agra', place: 'The great gate of the Taj Mahal, Agra', title: 'Not the Taj Mahal', at: [.5, .6],
    text: 'This is only the gate. The tomb itself is on the other side, out of sight. In front of it, drivers have come out from the city with their camels and are waiting for someone to hire them.',
    spots: [
      { at: [.54, .85], zoom: .4, low: -.02, name: 'Between two camels', text: 'He holds one by its rope and has the other at his shoulder. The card says the drivers can stand a heat that keeps every European indoors.' },
      { at: [.19, .87], zoom: .36, side: .14, name: 'Standing apart', text: 'He has no camel with him. He has turned to face the camera, and the card does not mention him.' },
      { at: [.3, .28], zoom: .42, low: 0, name: 'Flowers in stone', text: 'The pale vines round the arch are set into the marble piece by piece.' },
      { at: [.32, .55], zoom: .4, low: 0, name: 'How big it is', text: 'Find the people at the foot of the gate. They are the two or three small marks by the wall. The card gives the height as 140 feet.' },
    ], card: 'Camel drivers waiting at the gateway to the Taj Mahal', who, kept, url: BPL('sq87dh872') },
  { id: 'delhi', pic: 'delhi', year: 'Card 80', name: 'Delhi', place: 'Delhi, the Durbar procession, December 1902', title: 'What the jewels cost', at: [.5, .62],
    text: 'India’s princes ride through Delhi to honor a new British king, who did not come. The card says the jewels on one of them could be worth $100,000. A famine two years earlier had killed at least a million people.',
    spots: [
      { at: [.52, .84], zoom: .42, low: -.02, name: 'The nearest elephant', text: 'Its forehead is covered in pattern. The card points out gold round the tusks and silver beads round the ankles.' },
      { at: [.52, .66], zoom: .36, name: 'The silver seat', text: 'A prince’s howdah. The card says the princes had once ruled in their own right, and now owed allegiance to the British crown.' },
      { at: [.17, .56], zoom: .42, side: .14, low: 0, name: 'The crowd', text: 'They fill the street, the shopfronts and the roofs. The card calls them “picturesque enough to western eyes”.' },
      { at: [.83, .87], zoom: .4, side: -.1, low: -.05, name: 'Rifles', text: 'Men with rifles on their shoulders line the edge of the road. The card does not mention them.' },
    ], card: 'Marvels of richness and grandeur', who, kept, url: BPL('sq87dj614') },
  { id: 'again', pic: 'bombay', year: 'Card 2', name: 'Bombay again', place: 'Mumbai, today', title: 'The same station', at: [.56, .55],
    text: 'You have turned all the way round. India became independent in August 1947. The station was named after Queen Victoria. Since 1996 it has carried the name of Shivaji, a king who fought an empire, and trains still leave from it all day.',
    spots: [{ at: [.2, .7], zoom: .46, name: 'The man who looked back', text: 'If he was thirty when he stopped here, he would have been about seventy-four in 1947. We do not know his name. The card had room for the price of the station.' }],
    card: 'The most magnificent railway station in the world', who, kept, url: BPL('sq87dk157') },
];
export const MEASURED = new Set(['bombay', 'lahore', 'srinagar', 'simla', 'darjeeling', 'calcutta', 'lucknow', 'agra', 'delhi']);
