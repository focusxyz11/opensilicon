/* The words of the Switch in memory that adds, in English, on its plate and cut open (places/keep/): a part of words/en/adds.js, by itself so
   that it can be read by itself */
export default {
  says: {
    name: 'Made to keep, not to hurry',
    lead: 'A switch that hardly leaks is a slow one.',
    body: [
      'Memory keeps a number as a handful of electrons. If they leaked away, it would be forgotten. So its factory gives every switch [[a thick skin|skin]] and a long way from [[one end|from]] to [[the other|to]]. That keeps electrons in. It also makes the [[gate|pull]] weak and the switch slow: about {slower} times slower than one made for adding, and up to {roomier} times as large.',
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
    lead: 'Drag the gate up or down. Drag an end in or out.',
    body: [
      'This is a switch as a memory factory makes it, cut open. [[Its gate|pull]] lies flat on the silicon, on [[a skin|skin]] that is {skinThen} thick, and [[the way|atoms]] under it is long. Beside it stands [[a fast one|fast]] at the same scale: three thin sheets, held from all sides.',
      'It has two jobs. The first is to keep. A number in memory is a little charge in [[a store|store]], and only a shut switch holds it there. No switch shuts quite tight, so some of the charge runs off. That is why memory is read and written back all over again, every {refresh}. What is left by then has to be enough to be read.',
      'The second job is to hurry, once adders are made of it. A gate says something by filling [[a wire|wire]] or emptying it. The thicker the skin, the less of the pull arrives in the silicon, and the longer the way, the fewer electrons get across in a moment. So the wire fills slowly.',
      'Why not simply make the way shorter? The two ends pull at the silicon between them too. Far apart, each is hardly felt in the middle, and the gate alone decides. Close together they hold the way half open, and it can no longer be shut.',
      'And why not a thinner skin? For a while that helps with both, because the gate gets a better hold. Then the skin is only a few atoms thick, and electrons go straight through it. Memory has one more reason to be careful: the switch at a store is opened with a higher voltage, and a thin skin would not stand that for years. There are memory chips with two kinds of switches, one with a skin of {skinThen} and one of {skinThin}. Each kind more is more work in the factory.'
    ],
    turn: 'Get both vessels as full as you can. What did you have to give up?',
    asks: [
      'How is the fast one held?',
      'What are such slow adders good for?',
      'What is a skin a few atoms thick?'
    ],
    keeps: 'True size and one scale for both, one plain colour for each material. How full the two vessels are is worked out.',
    guess: 'That the way is as long as its line is fine, how deep the ends are felt, how much of the load is wire, and that a tenth of the store is lost at the start. The vessels are drawn to be read: a real store is far taller, and a wire does not stand upright.'
  },
  labels: { gate: 'gate', skin: 'a thick skin', from: 'one end', to: 'the other' },
  parts: {
    pull: { name: 'the gate', line: 'It pulls through the skin under it. The thicker that is, the weaker the pull.' },
    skin: { name: 'the skin', line: 'The thicker it is, the less leaks through. That is what memory needs.' },
    from: { name: 'one end', line: 'Electrons wait here.' },
    to: { name: 'the other end', line: 'Fewer arrive, and later.' },
    atoms: { name: 'the silicon', line: 'One flat piece, and the current stays at its surface.' },
    store: { name: 'what it keeps', line: 'A number, as charge. {keepLeft} is left when memory is written anew, after {refresh}.' },
    wire: { name: 'its wire', line: 'It has to be filled. While the fast switch fills its own, this one gets to {keepFull}.' },
    fast: { name: 'a fast switch', line: 'The one under a fast adder, at the same scale. Its wire is full.' }
  },
  /* cut open: what the names say, what happens, and what a click does */
  keep: {
    store: 'its number: {keepLeft}',
    wire: 'its wire: {keepFull}',
    fast: 'a fast one',
    skin: 'skin: {skinNow}',
    telling: '{keepLonger} · half forgotten after {keepHalf}',
    longer: '{n} times as long as the fast one',
    asQuick: 'as quick as the fast one',
    second: 'a second',
    seconds: '{n} seconds',
    short: 'less than 1 ms',
    skinLess: 'Make the skin thinner',
    skinMore: 'Thinner still',
    skinBack: 'Back to {skinThen}',
    wayLess: 'Make the way shorter',
    wayMore: 'Shorter still',
    wayBack: 'Back to {wayThen}'
  }
};
