/* The words of the Switch in memory that adds, in English, on its plate and cut open (places/keep/): a part of words/en/adds.js, by itself so
   that it can be read by itself */
export default {
  says: {
    name: 'Made to keep, not to hurry',
    lead: 'A switch that hardly leaks is a slow one.',
    body: [
      'Memory keeps a number as a little charge. If that leaked away, it would be forgotten. So its factory gives every switch a long way from [[one end|from]] to [[the other|to]], for then it shuts more tightly. And it gives it [[a thick skin|skin]] of glass, for where a number is kept, the switch is opened with {raised}, more than any other, and the skin has to last for years. Both make the [[gate|pull]] weak and the switch slow: about {slower} times slower than one made for adding, and up to {roomier} times as large.',
      'The adders have to be made of these, in the same factory, on the same piece of silicon. So they are few and slow, and with more answers to write there is nothing more to get out of them.',
      'You took a problem away at one layer, and here it is again at another. That is what inventing a machine is like.'
    ],
    turn: 'What would you change here, so that it both keeps and hurries?',
    asks: [
      'Could it be made quicker?',
      'Is it other silicon?',
      'When is this machine the better one?',
      'What if the adders moved out?'
    ],
    keeps: 'What is thicker, what is longer, and that both make it slower.',
    guess: 'How thick and how long. Every factory keeps its recipe to itself.'
  },
  cutaway: {
    name: 'Keep, or hurry',
    lead: 'Drag an end. Click the gate.',
    body: [
      'This is a switch as a memory factory makes it, cut open. [[Its gate|pull]] lies flat on the silicon, on [[a skin|skin]] that is {skinThen} thick, and [[the way|atoms]] under it is long. Beside it stands [[a fast one|fast]] at the same scale: three thin sheets, held from all sides.',
      'It has two jobs. The first is to keep. A number in memory is a little charge in [[a cup|store]], and only a shut switch holds it there. No switch shuts quite tight, so some of the charge runs off. That is why memory is read and written back all over again, every {refresh}. What is left by then has to be enough to be read.',
      'The second job is to hurry, once adders are made of it. A switch says something by filling [[a wire|wire]] or emptying it. The thicker the skin, the less of the pull arrives in the silicon, and the longer the way, the fewer electrons get across in a moment. So the wire fills slowly.',
      'Why not simply make the way shorter? The two ends pull at the silicon between them too. Far apart, each is hardly felt in the middle, and the gate alone decides. Close together they hold the way half open, and it can no longer be shut. Then memory has to be written back so often that no time is left for work. {wayThen} is about as good as it gets: longer is slower, and a little shorter already gains nothing.',
      'And why not a thinner skin? The wire would fill sooner, and the number would even keep a little better, because the gate gets a firmer hold. But the switch at a cup has to let all of the charge through, and for that it is opened with {raised}, much more than the others need. Glass stands that only for a time, and the thinner it is, the shorter: the skin of {skinThen} for longer than anyone will ask, one of {skinThin} for a few hours. Then it gives way, the gate touches the silicon, and nothing is kept any more.',
      'So there are memory chips with two kinds of switches: a thick skin at the cups, and one of {skinThin} where no raised voltage comes. Adders could be made of the thin kind. But each kind more is more work in the factory, and the way stays long.'
    ],
    turn: 'Get both as full as you can, the cup and the wire. What did you have to give up?',
    asks: [
      'How is the fast one held?',
      'What are such slow adders good for?',
      'What is a skin a few atoms thick?'
    ],
    keeps: 'True size and one scale for both, one plain colour for each material. How full the cup and the wire are is worked out.',
    guess: 'That the way is as long as its line is fine, how deep the ends are felt, how much of the load is wire, that a skin has to last ten years, and that a tenth of the cup is lost at the start. Both are drawn to be read: a real cup is far taller, and a wire does not stand upright. At a cup, the gate is really sunk into the silicon.'
  },
  labels: { gate: 'gate', skin: 'its skin', from: 'one end', to: 'the other' },
  parts: {
    pull: { name: 'the gate', line: 'It pulls through the skin under it. The thicker that is, the weaker the pull.' },
    skin: { name: 'the skin', line: 'Glass. It has to stand {raised} for years, and the thinner, the shorter it does.' },
    from: { name: 'one end', line: 'Electrons wait here.' },
    to: { name: 'the other end', line: 'Fewer arrive, and later.' },
    atoms: { name: 'the way', line: 'Silicon, in one flat piece. The current stays at its surface.' },
    store: { name: 'what it keeps', line: 'A number, as charge. {keepLeft} is left when memory is written anew, after {refresh}.' },
    wire: { name: 'its wire', line: 'It has to be filled. When the fast one is done, this one is at {keepFull}.' },
    fast: { name: 'a fast switch', line: 'The one under a fast adder, at the same scale. Its wire is full.' }
  },
  /* cut open: what the names say, what happens, and what a click does */
  keep: {
    store: 'kept: {keepLeft}',
    wire: 'wire: {keepFull}',
    fast: 'wire: 100%',
    skin: 'skin: {skinNow}',
    way: 'way: {wayNow}',
    fastWay: 'fast: {size}',
    fastShort: 'fast',
    telling: 'half forgotten: {keepHalf}',
    broken: 'the skin gave way after {skinLasts}',
    holds: 'stands that for {n} years and longer',
    gives: 'gives way in {time}',
    years: '{n} years',
    days: '{n} days',
    hours: '{n} hours',
    seconds: '{n} seconds',
    ms: '{n} ms',
    one: { years: 'a year', days: 'a day', hours: 'an hour', seconds: 'a second' },
    short: 'less than 1 ms',
    skinLess: 'Make the skin thinner',
    skinMore: 'Thinner still',
    skinBack: 'Back to {skinThen}',
    wayLess: 'Make the way shorter',
    wayMore: 'Shorter still',
    wayBack: 'Back to {wayThen}'
  }
};
