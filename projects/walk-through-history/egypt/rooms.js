// The fourth walk: nine cards from one box of a hundred, photographed in Egypt and copyrighted in 1896 and 1897. `at` is a place in the photograph, [across, down] from its top left corner, 0 to 1.
// Captions say only what the picture shows, what the card itself says, or what a source listed on the page says.
const AUC = id => `https://digitalcollections.aucegypt.edu/digital/collection/p15795coll8/id/${id}`, uu = 'Underwood & Underwood', kept = 'American University in Cairo, Rare Books and Special Collections Library';
export const WALK = { name: 'Egypt: the people in front', short: 'Egypt', other: { name: 'America: from slavery to freedom', url: '/projects/walk-through-history/' }, last: 'Walk through America, 1860 to 1900' };
export const ROOMS = [
  { id: 'sphinx', pic: 'sphinx', year: '1896', name: 'The Sphinx', place: 'Giza, on a card dated 1896', title: 'Look for the people', at: [.52, .5],
    text: 'The card is called “The Sphinx and Pyramid of Chefren”. Five people are in this picture and it mentions none of them. This walk is about the people standing in front.',
    spots: [
      { at: [.69, .2], zoom: .34, low: 0, name: 'On top of the head', text: 'Someone has climbed up and is standing on the Sphinx. He makes it easy to see how big the stone is. That may be why he is there.' },
      { at: [.625, .41], zoom: .34, side: -.04, name: 'Under the ear', text: 'A man in a dark cloak over a white robe, as tall as the Sphinx’s ear and not much more.' },
      { at: [.28, .68], zoom: .44, side: .1, name: 'The rider', text: 'A long gun is slung on his back. He is not looking at the Sphinx, or at us.' },
      { at: [.72, .72], zoom: .5, side: -.06, name: 'The second rider', text: 'He has turned round in the saddle to face the camera, one hand on his hip.' },
    ], card: 'The Sphinx and Pyramid of Chefren, Egypt', who: uu, kept, url: AUC(20) },
  { id: 'climb', pic: 'climb', year: '1896', name: 'The climb', place: 'The Great Pyramid, on a card dated 1896', title: 'Pulled up by the arms', at: [.42, .52],
    text: 'Visitors came to climb the Great Pyramid, and local men hauled them up it. A guidebook of the time advised hiring three: two to pull your arms and one to push from behind. It is forbidden now.',
    spots: [
      { at: [.375, .6], zoom: .46, name: 'The dark hat', text: 'Here is the visitor, from behind: a hat, a dark sleeve, a hand held up to be pulled.' },
      { at: [.27, .64], zoom: .46, side: .08, name: 'The man below', text: 'Barefoot on the edge of the block, he has hold of the visitor’s other arm.' },
      { at: [.53, .55], zoom: .42, name: 'In black', text: 'Someone in a black cloak from head to foot has hold of the visitor’s raised hand. The card does not say who.' },
      { at: [.31, .4], zoom: .4, side: .08, low: 0, name: 'Higher up', text: 'It is the same again one step further on: a man in white sits and reaches up to a hand coming down.' },
    ], card: 'Climbing Cheops, the greatest of the Pyramids, Egypt', who: uu, kept, url: AUC(23) },
  { id: 'table', pic: 'table', year: '1897', name: 'The table', place: 'The Mena House hotel, Giza, on a card dated 1897', title: 'Dinner beside the pyramids', at: [.55, .52],
    text: 'This is where the climbers ate. The hotel stood at the foot of the pyramids. Before anyone sits down, the staff have been asked to stand still and look at the camera.',
    spots: [
      { at: [.52, .51], zoom: .46, name: 'Three in a row', text: 'White jackets, black bow ties, and three quite different ways of holding still.' },
      { at: [.87, .5], zoom: .42, side: -.1, name: 'The one who moved', text: 'His jacket is sharp and his face is a blur. The camera needed everyone to keep still a little longer than he did.' },
      { at: [.66, .77], zoom: .5, low: 0, name: 'The napkins', text: 'Every one is folded to a point. In this hotel, even the napkins are pyramids.' },
      { at: [.3, .28], zoom: .85, side: .08, name: 'The wall', text: 'A striped horseshoe arch in the old Cairo manner, round a sideboard and a row of tiles.' },
    ], card: 'The Mena House Dining Room, at the Gizeh Pyramids, Egypt', who: uu, kept, url: AUC(26) },
  { id: 'parade', pic: 'parade', year: '1896', name: 'The parade', place: 'Cairo, on a card dated 1896', title: 'The seat with no one in it', at: [.48, .5],
    text: 'The pilgrims are leaving for Mecca, and the whole street has come. The card calls this the “Holy Carpet”. It is really the mahmal, a tent of embroidered cloth that rode on a camel, with no passenger inside.',
    spots: [
      { at: [.5, .72], zoom: .42, name: 'The cloth', text: 'Look at the stitching. Almost no part of it has been left plain. The custom went back to at least the 1200s. The last one was sent in 1926.' },
      { at: [.23, .52], zoom: .42, side: .1, name: 'The crowd', text: 'It fills the street as far back as the camera can see. One man rides above it.' },
      { at: [.82, .87], zoom: .38, side: -.1, low: -.03, name: 'One man looks up', text: 'Nearly everyone is watching the camel. In the open space he has turned, and seems to be looking at the camera.' },
      { at: [.49, .2], zoom: .4, low: 0, name: 'The top', text: 'A finial on the point of the roof, level with the upstairs windows.' },
    ], card: 'The Holy Carpet Parade, Cairo, Egypt. Starting for Mecca', who: uu, kept, url: AUC(299) },
  { id: 'boy', pic: 'boy', year: '1897', name: 'The boy', place: 'A studio in Cairo, on a card dated 1897', title: 'A “typical” donkey boy', at: [.48, .5],
    text: 'Donkey boys took visitors round Cairo. This one has been sat on a stool in front of a sheet. There is no donkey, no street and no name. The card says he is typical.',
    spots: [
      { at: [.48, .16], zoom: .36, name: 'His face', text: 'His cap is pushed right to the back of his head. He has been told where to look, or has decided.' },
      { at: [.44, .6], zoom: .38, name: 'His hands', text: 'One hand is holding the other, in his lap.' },
      { at: [.07, .42], zoom: .5, side: .18, name: 'The edge of the sheet', text: 'The backdrop does not quite reach. Behind it there are shutters, and a room.' },
      { at: [.5, .95], zoom: .36, low: -.06, name: 'His feet', text: 'Bare, on the studio floor, beside the iron feet of a screw stool.' },
    ], card: 'A Typical Donkey Boy of Cairo, Egypt', who: uu, kept, url: AUC(38) },
  { id: 'wheel', pic: 'wheel', year: '1896', name: 'The wheel', place: 'Egypt, on a card dated 1896', title: 'Somebody’s day out', at: [.48, .5],
    text: 'George Ferris’s giant wheel had been the wonder of Chicago in 1893. This one is made of poles, stands in a village, and is full of children. For once nobody is here to show how big a stone is.',
    spots: [
      { at: [.355, .1], zoom: .42, low: .02, name: 'The top of the wheel', text: 'He has stopped at the highest point and is standing up. The two beside him are sitting down and holding on.' },
      { at: [.17, .43], zoom: .46, side: .1, name: 'Next to go up', text: 'Two more wait in the seat below. One frowns into the sun.' },
      { at: [.9, .6], zoom: .5, side: -.12, name: 'The laugh', text: 'He has put his face right in front of the camera, and spoiled the view of the wheel, and made the picture.' },
      { at: [.4, .72], zoom: .46, name: 'In the sun', text: 'One child has a whole arm up against the light. To look at the camera, they have to look toward the sun.' },
    ], card: 'An Egyptian “Ferris Wheel”', who: uu, kept, url: AUC(230) },
  { id: 'king', pic: 'king', year: '1897', name: 'The king', place: 'The temple of Seti I, Abydos, on a card dated 1897', title: 'Face to face', at: [.46, .52],
    text: 'On the wall, King Seti makes an offering to a god. He was carved more than 3,000 years ago. The card names the king and the god. It says nothing of the man standing in front of them.',
    spots: [
      { at: [.2, .68], zoom: .44, side: .08, name: 'The man', text: 'He has been photographed exactly as the wall shows its kings: from the side, looking straight ahead.' },
      { at: [.79, .2], zoom: .4, side: -.1, low: 0, name: 'The king', text: 'A cobra on his brow, a collar on his chest, and a crack that has run through his cheek.' },
      { at: [.58, .62], zoom: .42, side: -.04, name: 'The offering', text: 'His hands are held out over it. The two are facing each other across it: the king on the right, the man on the left.' },
      { at: [.32, .3], zoom: .9, side: .06, low: 0, name: 'The shadow', text: 'The god’s head and shoulders are lost in it. The card tells you he is Amen-Ra.' },
    ], card: 'King Seti I offering to the god Amen-Ra, Abydos Temple, Egypt', who: uu, kept, url: AUC(164) },
  { id: 'obelisk', pic: 'obelisk', year: '1896', name: 'The obelisk', place: 'Karnak, on a card dated 1896', title: 'How are the mighty fallen', at: [.46, .56],
    text: 'It was one of a pair, about 30 meters tall, put up for Hatshepsut, a woman who ruled as king. An earthquake brought this one down. The top lay here among the rubble. In April 2022 it was stood up again.',
    spots: [
      { at: [.23, .5], zoom: .56, side: .06, name: 'The point', text: 'One piece of granite. This is only the top third of it. It weighs 90 tons.' },
      { at: [.24, .71], zoom: .38, side: .06, name: 'The man underneath', text: 'He is sitting in its shade. In an old photograph of a ruin, always look for the person. He is how you know the size.' },
      { at: [.14, .88], zoom: .38, side: .14, low: -.04, name: 'The nearest one', text: 'Wrapped in white, chin down. He has not looked round for the picture.' },
      { at: [.61, .81], zoom: .38, side: -.06, name: 'The rider', text: 'He has been brought into the middle of the picture on a white donkey, and told to wait, or so it looks.' },
    ], card: '“How are the mighty fallen,” The broken Obelisk of Karnak, Upper Egypt', who: uu, kept, url: AUC(221) },
  { id: 'lunch', pic: 'lunch', year: '1897', name: 'The lunch', place: 'The temple of Medinet Habu, Thebes, on a card dated 1897', title: 'Someone else’s temple', at: [.5, .54],
    text: 'British troops had occupied Egypt in 1882, and were still there. Here a visitor has spread his lunch on the floor of a temple. Five people stand round him. The card is called “Luncheon”.',
    spots: [
      { at: [.76, .58], zoom: .56, side: -.08, name: 'The visitor', text: 'A stiff collar, a folded handkerchief, a cap. He has taken hold of the end of a palm branch.' },
      { at: [.33, .24], zoom: .56, side: .06, name: 'The girls', text: 'Three jars, each balanced on a head. Two are steadied with a hand. The tallest girl has let go of hers.' },
      { at: [.57, .8], zoom: .36, low: -.02, name: 'The lunch', text: 'A white cloth, a cake or a loaf, a full plate and a dark bottle of wine.' },
      { at: [.6, .32], zoom: .38, side: -.02, name: 'Looking down', text: 'She does not look at him, and she does not look at us. Two strings of beads show at her neck.' },
    ], card: 'Luncheon in the Temple of the Medinet Habu, Thebes, Egypt', who: uu, kept, url: AUC(248) },
  { id: 'again', pic: 'sphinx', year: '1896', name: 'The Sphinx again', place: 'Giza, on a card dated 1896', title: 'Now you see them', at: [.52, .5],
    text: 'You have turned all the way round. British soldiers did not finally leave Egypt until 1956. The box sold all these people as scenery. You came to see the Sphinx. Where did you look first this time?',
    spots: [{ at: [.69, .2], zoom: .34, low: 0, name: 'On top of the head', text: 'Still there. We do not know his name.' }],
    card: 'The Sphinx and Pyramid of Chefren, Egypt', who: uu, kept, url: AUC(20) },
];
export const MEASURED = new Set(['sphinx', 'climb', 'table', 'parade', 'boy', 'wheel', 'king', 'obelisk', 'lunch']);
