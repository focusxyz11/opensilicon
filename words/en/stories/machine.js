/* The stories of the things of one place, in English: what stands beside a thing when it is looked at closely, and in the
   document under the sentence that names it. By its key, as in the parts of words/en/machine.js. Every line may be left out:
     is       what it is, and what it is made of
     size     how large it really is
     now      what it does at this moment, with a number in braces from an engine
     without  what would happen without it
     try      what to do to it and what to watch, where lab/things.js says what can be done (tries)
     guess    what of this is our guess
   [[words|key]] ties words to another thing of this place, and leads there. Under 80 words in all. */
const cooler = {
  is: 'Metal fins on a plate. [[The chip|package]] is no larger than a stamp; the fins give the air a surface many times that.',
  size: 'With the board under it, {boardHigh} tall.',
  now: 'It carries off {carried}.',
  without: 'The silicon alone goes from {atWork}, warm at work, to too hot in {lasts}.',
  try: 'Take it off, and read what it does now. Do more answers change that?',
  guess: 'How the fins are cut.'
};
export default {
  cooler,
  /* and what is seen only where it is cut open (places/cooled/) */
  air: {
    is: 'It comes from the front of the box, is pushed through between the fins of [[the cooler|cooler]], and takes along what they give it.',
    now: 'All that goes through the box, {boxAir} a second, comes out {airWarmer} warmer.',
    without: 'The fins would soon be as hot as [[the chip|chip]].',
    try: 'Ask for more answers. Does the air get much warmer?',
    guess: 'How warm it is at each place here. Known is only how it leaves the box.'
  },
  chip: {
    is: 'One piece of silicon, lying on its face. All that goes in as power comes out again as heat, whatever it has worked out, and goes into [[the cooler|cooler]].',
    size: '{chipThick} thick. Over it stand {boardHigh} of board and metal.',
    now: 'With its memory it draws {eachPower}.',
    without: 'No heat, and no words.',
    try: 'Ask for more answers, and count what comes.'
  },
  feed: {
    is: '{coils} coils, as close to [[the chip|chip]] as they can stand. A chip can bear only about one volt, so the current has to be large instead.',
    now: 'At one volt, {eachPower} are {amps} amperes.',
    without: 'From further away much would be lost: so large a current warms whatever it runs through.',
    guess: 'Where each of them stands, and that it is just one volt.'
  },
  /* the same one, off already: how tall it stands and what to try on it are left out */
  loose: { is: cooler.is, now: cooler.now, without: cooler.without, guess: cooler.guess },
  supply: {
    is: '{supplies} supplies side by side, each good for {supplyEach}. They turn the current from the wall into one that [[the packages|package]] can be fed with.',
    now: 'Together they give {allPower}: {wallTakes} for every word that is written, and only {packTakes} of it for [[the packages|package]].',
    without: 'Two may fail and nothing is lost. With a third gone, nobody promises anything.'
  },
  between: {
    is: 'Four chips that do no sums and only pass numbers on. Any two [[packages|package]] can talk through them.',
    size: '{switchRoad} a second into each package and as much out. Its own memory gives it {roadToday}.',
    now: 'Packages that share a word meet here {meetings} times for it. With {share}, {talks} of 100 moments go by in that.',
    without: 'Eight small machines, each with only what fits in its own memory.',
    try: 'Let more share a word. What gets shorter, and what does not?'
  },
  package: {
    is: 'Where the work is done: one large chip and its memory, on a small board of their own. It lies bare here because [[its cooler|cooler]] is taken off.',
    now: 'It draws {eachPower}, and writes {allNow} words a second, alone or with those that share its words.',
    without: 'A mind that needs all eight could not say another word.'
  },
  fans: {
    is: 'Twelve pairs, one fan behind the other. All their air goes through [[the coolers|cooler]].',
    now: 'They push {boxAir} of air a second through the box, and it goes out {airWarmer} warmer.',
    without: 'The coolers would soon be as hot as what they stand on. Whoever exchanges a pair has half a minute.',
    try: 'Ask for more answers. How much warmer does the air get?',
    guess: 'How the pairs are stacked, and that they always turn as fast.'
  },
  board: {
    is: 'Stiff sheets with copper between them, pressed into one. Every number that goes from one package to another crosses it twice, by way of [[the four junctions|between]].',
    size: '{boardLong} by {boardWide}, and with all it carries {boardWeight}.',
    without: 'Eight packages in a box, and none that knows of another.'
  },
  computer: {
    is: 'Under the packages lies a whole computer of the usual kind. It reads what is asked, hands it up to [[the packages|package]], and passes on the words that come back.',
    size: '{processors} processors, and {sticks} sticks of memory.',
    without: 'The packages would be ready, and hear nothing of the world.',
    guess: 'Where its parts stand.'
  }
};
