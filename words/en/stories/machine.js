/* The stories of the things of one place, in English: what stands beside a thing when it is looked at closely, and in the
   document under the sentence that names it. By its key, as in the parts of words/en/machine.js. Every line may be left out:
     is       what it is, and what it is made of
     size     how large it really is
     now      what it does at this moment, with a number in braces from an engine
     without  what would happen without it
     try      what to do to it and what to watch, where lab/things.js says what can be done (tries)
     guess    what of this is our guess
   [[words|key]] ties words to another thing of this place, and leads there. Under 80 words in all. */
export default {
  cooler: {
    is: 'Metal fins on a plate that spreads the heat. To the air it makes [[one stamp of silicon|package]] many times larger than it is.',
    size: 'With the board under it, {boardHigh} tall.',
    now: 'It carries off {eachPower}. The chip stays at some {atWork}.',
    without: 'The chip would be too hot after {lasts}, and slow itself down.',
    try: 'Ask for more answers. A waiting chip is nearly as warm.',
    guess: 'How the fins are cut. The time is for the silicon alone.'
  },
  supply: {
    is: '{supplies} supplies side by side, each good for {supplyEach}. They turn the current from the wall into one that [[the packages|package]] can be fed with.',
    now: 'Together they give {allPower}.',
    without: 'Two may fail and nothing is lost. With a third gone, nobody promises that it goes on.'
  },
  between: {
    is: 'Four chips that do no sums and only pass numbers on. Any two [[packages|package]] can talk through them, whatever the others do.',
    size: '{switchRoad} a second into each package and as much out. Its own memory gives it {roadToday}.',
    without: 'Each package would have only what fits in its own memory: eight small machines, no longer one large one.'
  },
  package: {
    is: 'Where the work is done: one large chip and its memory, on a small board of their own. It lies bare here because [[its cooler|cooler]] is taken off.',
    now: 'It draws {eachPower}, and writes {allNow} words a second.',
    without: 'A mind that was spread over all eight would miss a part of itself, and could not say a word.'
  },
  fans: {
    is: 'Twelve pairs, one fan behind the other, so that one can stop and the air still moves. All of it goes through [[the coolers|cooler]].',
    now: 'They push {boxAir} of air a second through the box, and it goes out {airWarmer} warmer.',
    without: 'The coolers would soon be as hot as what they stand on. Whoever exchanges a pair has half a minute.',
    try: 'Ask for more answers. How much warmer does the air get?',
    guess: 'How the pairs are stacked, and that they always turn as fast.'
  },
  board: {
    is: 'Stiff sheets with copper between them, pressed into one. Every number that goes from one package to another crosses it twice, by way of [[the four switches|between]].',
    size: '{boardLong} by {boardWide}, and with all it carries {boardWeight}.',
    without: 'Eight packages in a box, and none that knows of another.'
  },
  computer: {
    is: 'Under the packages lies a whole computer of the usual kind. It reads what is asked, hands it up to [[the packages|package]], and passes on the words that come back.',
    size: '{processors} processors, and {sticks} sticks of memory.',
    without: 'The packages would be ready, and nobody would tell them what to do.',
    guess: 'Where its parts stand.'
  }
};
