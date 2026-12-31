/* The words of the page where a brain stands beside today's machine (brain/), in English. Strings only: numbers in braces are filled in by
   brain/app.js from engines/data/brain.js and engines/moving.js. For each layer: its name and one line; what each side is there; what stands
   in the column beside the whole stack (much, of); down, what the next layer is in this one; what is kept and what is guessed; and its parts, each
   with a line for the pointer and a short story. */
export default {
  rail: 'The brain',
  about: 'A brain and today\'s machine, each opened into the same eight layers, in one picture that is cut by a line you can move.',
  opening: 'The brain is on its way',
  failed: 'The brain did not load. Please open the page again.',
  seam: 'The line between the brain and today\'s machine',
  both: 'The problem both have',
  whole: 'The whole stack',
  back: 'Back',
  story: 'Its story in the lab',
  real: 'Real or calculated: {what}',
  from: 'From',
  far: { name: 'How far things have to travel', share: '{far}% of the way' },
  spends: '{n} on moving, for 1 on calculating',
  /* beside what is kept and what is guessed, while a machine is built for somebody (lab/needs.js) */
  needs: 'The people are made up, and what they ask for with them. We count {thinks} words of thinking for an answer. The price is that of the lab\'s machine that comes nearest: nobody has priced borrowed parts.',
  borrow: {
    back: 'Give it back', whole: 'What did it do to the whole?', where: 'Where is the problem now?', pull: 'Pull it over the line', held: 'Let go of it over today\'s machine.', heldBack: 'Let go of it over the brain, and it is given back.', pullBack: 'Pull it back over the line', own: 'A brain\'s part for the {layer}',
    chips: '{alive} of {chips} chips still work', joules: 'joules a word', words: 'words a second', together: 'words a second, all together', places: 'places to stand on', before: 'Today\'s machine', wholeName: 'One part from a brain', sheets: 'memory chips', degrees: '°C at the warmest', warmest: '°C where it is warmest',
    supply: { name: 'Voltage of its switches', at: '{volts} V' }, answers: { name: 'Ask for more answers', at: '{answers}' }, room: { name: 'Contacts in a square millimetre', at: '{close}' }, lets: { name: 'How far it lets through', at: '{lets} of {steps}' }, high: { name: 'Pieces on each other', at: '{high}' }, stream: { name: 'How fast the water runs', at: '{flow} ml a minute' }, ease: { name: 'How easily it changes', at: '{ease}%' }, rest: { name: 'Rest at night', at: '{dreams} dreams' }, days: { name: 'Days with the boy', at: '{day}' }, pinch: { name: 'How big the pinch', at: '{pinch}' }, none: 'none', one: 'one in {among}',
    gate: {
      put: 'Put this gate into the machine', machine: 'With a borrowed gate', after: 'with a borrowed gate', name: 'A borrowed gate',
      keeps: 'What it saves is calculated by the law of the race. How low it may go is calculated as for today\'s switch: the push gets smaller, the difference between two switches does not.',
      guess: 'That it is as quick as today\'s switch, and that two of them differ as much. Nobody has built one like it.',
      first: 'Its charges move as one now, so it needs far less push. Lower the voltage.',
      saves: 'A word takes {joules} joules now, not {was}. But it comes no sooner: still {after} a second.',
      dies: 'Too low. No two switches are quite alike, and now that decides. Which voltage is still safe?',
      wholeFirst: 'The gate is in, but its voltage is as high as before. Go to the Switch and lower it.',
      whole: 'A word takes {joules} joules, not {was}, and comes no sooner. The problem never was at the Switch.', wholeDies: 'At {volts} volts too many chips fail. Go to the Switch and give it more.',
      package: 'Calculating is nearly free now, so moving is all that is left. A better switch does not shorten the way.',
      much: 'a borrowed gate', of: 'at {volts} volts, not {top}', still: 'at {volts} volts, as before'
    },
    contact: {
      put: 'Put this contact into the machine', machine: 'With borrowed contacts', after: 'with borrowed contacts', name: 'Borrowed contacts',
      keeps: 'What it gains and what it loses is calculated by the law of the race, for the machine that comes nearest to it: small adders inside the memory. One like that has been built, to try it.',
      guess: 'That both are one idea. A real contact needs no adder: its strength alone does the sum. And the machine is one small sample, copied until it is as large as today\'s.',
      first: 'Numbers are used where they lie, so a word comes {sooner} times sooner. Now ask for more answers at once.',
      more: 'With {answers} answers at once, each reads everything again. The lead gets smaller. When is it gone?',
      many: 'With {answers} answers at once today\'s machine is ahead: it reads once for all. A brain has only one who asks.',
      whole: '{after} words a second, not {before}, for {joules} joules a word, not {was}. This part went where the problem was.',
      package: 'The road is quiet: only answers cross. What takes longest now is the big chip\'s own work.', packageLater: 'The road is quiet: what it has learned stays in the memory, and only answers cross.', packageAt: 'A quiet road',
      switch: 'The problem is here now. The adders lie in the memory, and switches that keep well are slow.'
    },
    both: {
      machine: 'With both', after: 'with both', name: 'Two parts from a brain', back: 'Give them back',
      few: '{after} words a second, not {before}. But so few answers hardly need a quicker switch. Ask for more at once.',
      whole: 'Alone, the gate hurried nothing. With the contacts the problem came to it: {after} words a second, not {alone}.',
      many: 'With {answers} answers at once today\'s machine is ahead of both: it reads once for all.',
      switchFew: 'Its switches are quick now. But for so few answers the big chip takes longest. Ask for more at once.',
      switch: 'A switch that must not leak is slow. This one stays shut and is quick: {after} words a second, not {alone}.',
      blocksFew: 'The numbers are used where they lie, by quicker adders. For so few answers it hardly shows. Ask for more at once.',
      blocks: 'The problem is here now. The adders are quick, and a row of memory still takes its time to open. A brain has no rows.',
      much: 'a borrowed gate', of: 'that keeps, and is quick', rows: { much: 'but its rows', of: 'take their time to open' },
      keeps: 'That a steeper switch lets more through and leaks no more, as in switches that were simulated. What it gains here is calculated by the law of the race.',
      guess: 'That it wins back all that a memory\'s switch has lost. A thick skin and a long way make that one slow too, and against those it does nothing.'
    },
    /* a machine of the visitor's own, with parts that have no name together: what the last of them did, why, and what holds it up now */
    mix: {
      name: 'Your own machine', keeps: 'What each part does is calculated by its own engine, and all of them together by one law, that of the race.', guess: 'That these parts would bear each other. No one has put them into one machine, so this one is an idea.', with: 'With {part}', without: 'Without {part}', together: 'All together', after: 'with {parts}', and: 'and', back: 'Give them all back',
      parts: { gate: 'the gate', contact: 'the contacts', cell: 'the cell', fold: 'the fold', veins: 'the vessels', web: 'the web' },
      short: { gate: 'gate', contact: 'contacts', cell: 'cell', fold: 'fold', veins: 'vessels', web: 'web' },
      faster: '{With}: {after} words a second, not {thenAll}.', slower: '{With} it is slower: {after} words a second, not {thenAll}.',
      cheaper: '{With} no word comes sooner, but one takes {joules} joules, not {thenJoules}.', dearer: '{With} a word takes {joules} joules, not {thenJoules}, and comes no sooner.',
      cooler: '{With} no word comes sooner, but it stays at {warm}, not {thenWarm}.', warmer: '{With} it gets warmer, {warm} and not {thenWarm}, and no quicker.',
      places: '{With} the {room} chips stand on {piles} places, not on {thenPiles}.', nothing: '{With} hardly anything changes.', all: 'All together: {after} words a second, not {before}.', today: 'Today\'s machine writes {before}.', dies: 'At {volts} volts too many chips fail. Go to the Switch and give it more.',
      learns: '{With} no word comes sooner. But it learns from whoever speaks with it: go into its Mind.', learnt: '{With} it stays as it was made, whoever speaks with it.',
      why: {
        'gate+contact': 'The adders inside the memory were slow. This gate is not.',
        'gate+fold': 'The gate takes less, so the pile stays cool, and needs no water.',
        'contact+veins': 'Memory that adds gets warm all through. The water takes that away.',
        'fold+veins': 'The pile was too warm to go on. The water takes that away.',
        'cell+fold': 'It is as quick as before, but no longer as wide.'
      },
      now: {
        road: 'What holds it up now is the road to its memory.', full: 'What holds it up now: its memory is full.', rest: 'What takes longest now is the big chip\'s own work.', sums: 'What takes longest now are the sums.',
        slow: 'What holds it up now are its slow switches.', opens: 'What takes longest now is to open the rows of its memory.', hot: 'It could go faster, but at {warm} it has to wait.', room: 'Hardly anything holds it up, but it takes {room} chips.', dies: 'Too many chips fail.'
      },
      package: '{high} pieces on each other: {after} words a second, at {warm}.',
      piled: 'The {room} chips lie two by two, {high} pairs on each other, on {piles} places. Pile them up, or bring the contacts closer.',
      titles: { package: 'How high?' }, sides: { package: 'Piles, {high} pieces high' }
    },
    fold: {
      put: 'Put this fold into the machine', machine: 'With a borrowed fold', after: 'with a borrowed fold', name: 'Laid on each other',
      first: 'A chip cannot be folded, but laid on another it can be. Numbers fall straight down: {after} words a second, not {before}.',
      more: 'Read once, used by all, and no road: {after} words a second, not {before}. But where does all the heat go?',
      whole: '{after} words a second, not {before}. What lies close together gets warm together: {warm} at the bottom of its piles.',
      wholeHot: 'It could go faster, but it may not: {warm} at the bottom of its piles, and only one roof to cool them.',
      package: '{after} words a second, and {warm} at the bottom. Higher piles are quicker, if they stay cool.',
      packageHot: 'Too warm to go faster: {after} words a second. All the heat leaves by one roof. Is a higher pile still better?',
      titles: { package: 'One roof' }, sides: { package: 'Piles, {high} pieces high' },
      takes: { package: { much: 'piles', of: 'with one roof each' }, chip: { much: 'laid on each other', of: 'as a sheet that is folded' } },
      keeps: 'How fast it writes and how warm it gets are calculated by the lab\'s own law, with a cooler as good as a real one of today.',
      guess: 'That such a machine can be as large as today\'s, and that the heat is the same all over a pile. Ones like it have been built small.',
      roomKeeps: 'That heat can leave a pile only by its roof, and that memory has to rest when it is over {most} °C. How warm it gets is calculated.',
      roomGuess: 'That the heat is the same all over a pile. In a real one some spots are warmer, and it may have to rest sooner.'
    },
    veins: {
      put: 'Put these vessels into the machine', machine: 'With borrowed vessels', after: 'with borrowed vessels', name: 'Cooled from inside',
      lead: 'Water keeps it at {warm}, not {warmNow}, and its pump takes {pump} watts. But no word comes sooner. How slowly may it run?',
      worse: 'It runs so slowly that it is worse than no water: {warm} where it is warmest, not {warmNow}.',
      slow: 'Too slow. The water is hot before it is through, so the work has to wait: {after} words a second, not {before}.',
      whole: '{warm} where it is warmest, not {warmNow}, and not one word sooner. Heat is not what holds this machine up.',
      takes: { machine: { much: 'vessels', of: 'as between the folds of a brain' } },
      keeps: 'How well water cools that runs between chips: IBM measured it, on three small ones. What its pump takes was calculated by those who planned such machines.',
      guess: 'That a large machine is cooled as well as that small one, the same everywhere, and that its pump and pipes lose as much as theirs: nearly all of what goes in.'
    },
    web: {
      put: 'Put this web into the machine', machine: 'With a borrowed web', after: 'with a borrowed web', name: 'It learns while it works',
      /* what the small mind knew before anybody spoke with it, and what the boy without a voice says (engines/learns.js). Each word is one ball */
      old: ['good morning how are you', 'can i have some water please', 'i am very tired today', 'what time is it now', 'please open the window', 'thank you very much', 'the bus is late again', 'where is my other shoe', 'it is cold outside today', 'i would like some tea'],
      his: ['my dog ate the sofa', 'race you to the river', 'that joke was so bad', 'please hide my homework quickly', 'the cat has a plan', 'i am faster than you', 'good grief not again', 'my left shoe can fly', 'a dragon ate the bus'],
      start: 'This small mind knows everyday talk, and hardly anything of the boy. Now he speaks with it, day after day.',
      stiff: 'Day {day}. It hardly knows him yet, and has hardly lost anything.',
      soon: 'Day {day}. It is learning him, and something else is already going.',
      forgets: 'It talks like him now. But of what it knew, {lost} in a hundred are gone. What if it rested at night?',
      less: 'It talks like him now, and lost {lost} in a hundred of what it knew. What if it changed more slowly?',
      nearly: 'It talks like him now, and lost only {lost} in a hundred of what it knew.',
      both: 'It talks like him now, and still knows nearly all that it knew.',
      whole: 'No word comes sooner, and none is cheaper. But now it learns from whoever speaks with it. Go into its Mind.',
      takes: { mind: { much: 'a web that learns', of: 'while it works' } }, of: ['of the boy\'s words', 'of everyday words'], right: 'next word known', in: '{n} of {all}',
      asks: 'What comes after this?',
      keeps: 'That this small mind learns and forgets: it is run here, and what it says is what comes out of it. By day the new is kept aside. At night it is learned, mixed with what the mind says to itself in its dreams.',
      guess: 'That a large mind would do the same. Large ones do forget: in tests with models of {size} billion numbers, what they scored in many subjects fell on average by {least} to {most}% while they were taught new tasks. Whether such dreams would save it, and what they cost, nobody knows. The sentences are ours.'
    },
    folded: {
      machine: 'With fold and vessels', after: 'with fold and vessels', name: 'Folded, and cooled from inside', back: 'Give them back',
      whole: 'Each needs the other. Alone, the vessels hurried nothing and the fold got too warm. Now it is {after} words a second, at {warm}.',
      few: '{after} words a second, not {before}, and cool. For so few answers the fold alone is as quick. Ask for more at once, and pile it higher.',
      veins: 'Alone they hurried nothing. Between the folds they do: {after} words a second, not {alone}. Their pump takes {pump} watts. How slowly may it run?',
      slow: 'Too slow. The water is hot before it is through, and the pile has to wait: {after} words a second, at {warm}.', slowPackage: 'The water runs too slowly for so high a pile: {after} words a second, at {warm}. Let it run faster.',
      package: 'Every piece has its own cooler: none is over {warm}. But water wants room: a pile is {tall} mm high, not {dry}.',
      fold: 'Laid on each other, with water between: {after} words a second, not {before}, and {warm} where it is warmest.',
      titles: { package: 'Many coolers' }, sides: { package: 'Piles, {high} pieces high, with water between' }
    },
    cell: {
      put: 'Put this cell into the machine', machine: 'With a borrowed cell', after: 'with a borrowed cell', name: 'A sum without an adder',
      first: 'It adds as the cell did, by being one piece: each contact lets its share through, and the flows meet. A word comes {sooner} times sooner.',
      more: 'No number is fetched, for one answer or for {answers}: {after} words a second, not {before}. Where is the problem now?',
      whole: 'No road and no rows: {after} words a second, not {before}. But a number that never moves needs a place of its own.',
      package: 'The problem is here again, and it is room. One contact holds one number, so this mind needs {room} chips, not {roomNow}.',
      packageNear: 'As close as they have been made: {room} chips, where today\'s memory needs {roomNow}. A brain packs its contacts in depth.',
      chip: 'Sixty-four sheets of contacts. No number ever leaves its place; only what came out goes on.',
      blocks: 'All lines are pushed at once, and all sums are there at once. No row has to open first.',
      switch: 'Not on, or off, but anything between: that is the number it remembers. And it never lets through quite the same twice.',
      titles: { package: 'One place for each number', chip: 'It stays where it is', blocks: 'All at once', switch: 'Anything between' },
      sides: { package: '{room} chips, and no road', chip: 'Sheets of contacts', blocks: 'A sheet of contacts', switch: 'Open by {lets} of {steps}' },
      takes: { package: { much: 'so many chips', of: 'one place for each number' }, chip: { much: 'sheets of contacts', of: 'that keep their numbers' }, blocks: { much: 'all at once', of: 'with no row to open' }, gate: { much: 'a sum without an adder', of: 'where flows meet' }, switch: { much: 'anything between', of: 'on and off' } },
      keeps: 'That flows add up where lines meet, and that chips which calculate so have been built and measured. How soon a word comes is calculated by the law of the race.',
      guess: 'That a mind as large as this one bears sums that are a little off, and that the many chips cost nothing while they wait, or when they talk to each other. Nobody has built one so large.',
      roomKeeps: 'How closely the contacts lie: from the first chip of this kind to the densest piece, both measured. How many chips that makes is calculated.',
      roomGuess: 'That a whole chip can be as dense as that one piece. All chips are drawn to one scale, but their order is ours.',
      labels: { field: 'chips of contacts', big: 'the big chip', said: 'what has been said', sheets: 'sheets of contacts', reads: 'what reads them', push: 'lines that push', cross: 'contacts', feet: 'the sums', pushes: 'a push', lets: 'a contact', sum: 'where it adds up', level: 'the sum', rows: 'in order', wild: 'in no order', foot: 'its foot' },
      next: { package: 'one of them', chip: 'one sheet', blocks: 'one line of it', gate: 'one contact', switch: 'what it stands on' },
      parts: {
        package: {
          field: { name: 'Chips of contacts', line: 'Each holds a few of the mind\'s numbers, and works on them.', story: 'A word goes through all of them once, layer after layer, from the inside out. Most of them wait most of the time: a number is at work only for the moment when its layer is asked.' },
          big: { name: 'The big chip', line: 'It does what contacts cannot.', story: 'Contacts can only take numbers times what they remember. To compare a word with all the words before it, two things that both change have to meet. That is still done here, and it takes most of the time now.' },
          said: { name: 'What has been said', line: 'It changes with every word, so it stays in ordinary memory.', story: 'To set a contact anew takes far longer than to use it, and wears it out. So what is learned once lies in contacts, and what changes all the time does not. A brain manages both with one kind of contact. How, is an open question.' }
        },
        chip: {
          sheets: { name: 'Sheets of contacts', line: '{sheets} of them, {lines} lines by {lines} each.', story: 'Each sheet holds a piece of one layer of the mind. All of them can take a step together, and a step takes about half a millionth of a second.' },
          reads: { name: 'What reads them', line: 'It turns a flow into a number.', story: 'Between two sheets the sums are sent as plain numbers again, so that small errors do not pile up. This turning back is much of what such a chip has to pay for: letting physics do the sum is cheap, and asking it for the result is not.' }
        },
        blocks: {
          push: { name: 'Lines that push', line: 'Each brings one of the numbers that go in.', story: 'They all push at the same moment. A row of ordinary memory has to be opened, read and closed before the next one can be. Here nothing is read: the memory is simply used.' },
          cross: { name: 'Contacts', line: 'How wide each one is, is what it remembers.', story: 'At every crossing stands one, and it joins the line above to the line below. The more it lets through, the larger the number. So the sheet is a table of numbers and a machine that uses them, both in one.' },
          feet: { name: 'The sums', line: 'One for each gathering line, all at the same time.', story: 'What arrives at the foot of a line is everything its contacts let through, together. A sheet like this one is drawn with {few} contacts; a real one has {many}, and does as many sums in one step.' }
        },
        gate: {
          pushes: { name: 'A push', line: 'The harder it pushes, the more flows.', story: 'It is the number that comes in. Twice the push gives twice the flow, so the contact has multiplied, without knowing how. It is the same law that makes a lamp brighter with a stronger battery.' },
          lets: { name: 'A contact', line: 'The wider it is, the more it lets through.', story: 'It does what the contact of two nerve cells does: a strong one passes on more. Push times width is what gets through.' },
          sum: { name: 'Where it adds up', line: 'Flows that meet are one flow.', story: 'Nothing calculates here. Whatever falls onto the line runs on in it, and the line cannot help but carry the sum. The branch of a nerve cell adds in the same way, by being one piece.' },
          level: { name: 'The sum', line: 'It stands never quite still.', story: 'The result is a flow, so it can be a little more or a little less, and no two times are the same. An adder made of switches is right or wrong. This one is nearly right, always.' }
        },
        switch: {
          rows: { name: 'In order', line: 'Where the atoms stand in rows, current passes.', story: 'A slow, gentle heat puts the atoms in order, a short hot one melts the order away. Discs that could be written again used the same stuff, and read it with light.' },
          wild: { name: 'In no order', line: 'Here hardly anything gets through.', story: 'How far this part reaches decides how much the contact lets through. It can be set to many steps, but it creeps a little with time, and so a number slowly fades. A brain\'s contacts change too, all the time.' },
          foot: { name: 'Its foot', line: 'Where the current comes in, and the heat is made.', story: 'It is narrow, so that all the heat is made in one small spot. One strong push changes what the contact remembers; the many weak ones that use it leave it as it is.' }
        }
      }
    }
  },
  layers: {
    whole: {
      name: 'What could a machine borrow?',
      lead: 'Nature drew no layers. But both have one problem, and some parts of a brain can be pulled over the line.',
      brain: 'A brain', machine: 'Today\'s machine',
      keeps: 'The colors mean the same on both sides: blue is at work, cream remembers, grey waits or only carries, orange is on its way, copper brings power. The two do different work, so nothing here says which is better.',
      guess: 'That a brain has these eight layers at all. They are ours: nature never drew them.'
    },
    mind: {
      name: 'What the words wake', lead: 'Both look back at the words so far to find the next. How a brain does it is mostly not known.',
      brain: 'A web of cells', machine: 'Layers of sums', much: 'a web of cells', of: 'where a machine has layers of sums',
      down: 'The brain that carries it', next: 'a brain',
      keeps: 'That one word wakes many places at once, and that they share places.', guess: 'The web itself: which places a word wakes, and how they agree on the next one. Nobody has seen that.'
    },
    machine: {
      name: 'Fed and cooled', lead: 'Blood brings its power and carries its heat away. The box does it with copper and fans.',
      brain: 'Vessels, about {watts} watts', machine: 'A box, up to {boxWatts} watts', much: 'a brain in its vessels', of: 'where a machine has a box',
      down: 'The same brain, cut open', next: 'open it',
      keeps: 'The brain and the heart, from scans of one man, and both powers. They do not say which is better, for the work is not the same.', guess: 'The vessels: no scan of them was at hand, so they are grown over the real folds by a rule, thicker than they are, and the neck is shortened. Where the brain lights up is drawn too.'
    },
    package: {
      name: 'The long way', now: 'Both spend their energy on moving, not on calculating. Bring everything closer.', less: 'Closer helps both, but not equally. Go on.',
      none: 'With no way left, the brain hardly pays for moving. The machine still does: its memory itself takes that much.',
      lead: 'Both spend their energy on moving, not on calculating.', brain: 'Long fibres between regions', machine: 'A road to its memory', much: 'long fibres', of: 'where a machine has a road to its memory',
      down: 'A few folds of its sheet', next: 'a piece of its sheet',
      keeps: 'The folds, cut open, from a scan. Both shares are calculated: the brain\'s for its thinking part at rest, the machine\'s for one answer at a time, without what it takes just to be on.', guess: 'Which regions are joined, and that half the way costs half as much. A brain as small as that is imagined.'
    },
    chip: {
      name: 'A sheet that thinks', lead: 'Both are thin sheets. The brain folds its own, so that a large one fits a small head.',
      brain: 'Folded, {cells} billion cells', machine: 'Flat, {switches} billion switches', much: 'a folded sheet', of: 'where a machine has a flat one',
      down: 'One branch of one of its cells', next: 'a branch',
      keeps: 'That it is folded, and how thin it is: about {thick} mm. Each dark dot stands for very many cells.', guess: 'The shape of these folds, and where they light up.'
    },
    blocks: {
      name: 'Where it remembers', lead: 'Where two cells touch, the strength of the contact is the memory. It is used on the spot; a machine must fetch.',
      brain: 'Memory and work in one place', machine: 'Two places, and a road', much: 'contacts', of: 'that remember where they work',
      down: 'The cell this branch belongs to', next: 'the whole cell',
      keeps: 'That larger contacts are as a rule stronger ones, and that they change as one learns.', guess: 'This branch, where its contacts stand, and their rhythm. It is slowed down.'
    },
    gate: {
      name: 'Something decides', lead: 'A nerve cell listens to thousands of others, and fires when enough have spoken. A gate listens to two.',
      brain: 'One nerve cell', machine: 'Four switches', much: 'one nerve cell', of: 'with thousands of inputs, not two',
      down: 'One gate in its skin', next: 'a gate in its skin',
      keeps: 'How such a cell is built. The two are partners only by their job: a cell does far more than a gate.', guess: 'The branches of this one, grown by rule and drawn thicker than they are. Its pulse is slowed down.'
    },
    switch: {
      name: 'On, or off', lead: 'A brain’s charges move together: a small push is enough. In a transistor each is alone, and needs about {times} times that.',
      brain: 'A gate of protein, {step} millivolts a step', machine: 'A transistor, {push} millivolts a step', much: 'a gate of protein', of: 'that opens with a small push',
      down: 'What runs through it', next: 'what runs through',
      keeps: 'Every atom of the gate, shut and open, as measured in a bacterium\'s relative of ours. A step is the push that lets nearly three times as much through, for a transistor at its best.', guess: 'The way between shut and open, and where the salt is.'
    },
    atom: {
      name: 'A pinch of something else', lead: 'Salt in the water, guests in the silicon. Only because of them does anything flow. Take them away.',
      less: 'One guest among {among}. Water carries {wet} times what it did when pure. Silicon carries {silicon} times.',
      few: 'One guest among {among}. Water hardly notices. Silicon carries {silicon} times what it did: so clean must a chip factory be.',
      pure: 'Nothing but water, nothing but silicon. Now hardly anything flows on either side. Put a pinch back.',
      times: 'times pure, bars count zeros', by: 'How well it carries', pinch: ['water', 'silicon'],
      brain: 'Salt in water', machine: 'Electrons in silicon', much: 'salt in water', of: 'where a machine has electrons',
      keeps: 'That a grain of sodium wears {waters} waters, and how much better both carry with their guests, calculated from what was measured. The bars there show how many zeros it is. At the right end there is as much salt as in the water around a brain, one sodium for every {brain} waters, and as many guests in the silicon.', guess: 'Where each water is, and only some are drawn. There are also far too many guests here for so few waters and atoms, so that you find some, salt has a second half that is left out, and an electron would be gone before you saw it.'
    }
  },
  labels: { words: 'the words so far', web: 'the web', tree: 'its vessels', heart: 'the pump', fibres: 'long fibres', region: 'a region', sheet: 'the sheet', cut: 'cut open', contact: 'a contact', branch: 'a branch', body: 'it decides', listens: 'it listens', speaks: 'it speaks', arm: 'an arm', fat: 'fat', joined: 'joined charges', veins: 'vessels', small: 'a very small mind', lowest: 'the warmest piece', salt: 'sodium', water: 'water', coat: 'its coat' },
  parts: {
    mind: {
      small: { name: 'A very small mind', line: 'A ball is a word. A line leads to the word it says next.', story: 'It has {words} words, where a real one has hundreds of thousands. Cream lines it had before, blue ones it learned from the boy, and a line is as thick as it is sure. All of them lie in the same few contacts, so whoever changes one, moves the others a little. Point at a word, and it goes on from there.' },
      words: { name: 'The words so far', line: 'What has been heard. The next one is still missing.', story: 'The same tablets as in the machine. Each word that comes wakes some places of the web behind it, and what they do together brings up a next word.' },
      web: { name: 'The web', line: 'Places that a word wakes, each joined to its neighbours.', story: 'There is no first layer and no last. One place belongs to many words, and one word to many places, so losing a few places does not lose the word. A machine\'s mind spreads its words over its numbers too.' }
    },
    machine: {
      veins: { name: 'Vessels', line: 'Cool water goes in, warm water comes out.', story: 'A brain has no cooler on its outside worth the name. Its blood runs through every part of it, so close that no cell is far from it, and takes the heat along. Water between chips does the same, and no heat has to climb through the others to get out.' },
      tree: { name: 'Its vessels', line: 'They bring sugar and air, and take the heat away.', story: 'Power and cooling run in the same pipes here. In the box they are two systems: copper brings the power, and fans blow the heat out. And these pipes do not stop at the surface: they branch on into the folds, until no cell is far from one.' },
      heart: { name: 'The pump', line: 'One heart drives all of it.', story: 'The brain has no power of its own to speak of. It lives on what comes by, every second, and faints within seconds when nothing comes. The box has fans instead, one row of them, and a plug in the wall.' }
    },
    package: {
      veins: { name: 'Vessels', line: 'Water between the pieces, and up and down beside them.', story: 'The first piece is as close to the water as the last, so it does not matter how many there are. But a gap for water is as high as the two chips beside it, so the pile gets nearly twice as high, and only {wires} wires a square millimetre can cross. Here that is enough. A brain pays for its blood too, in room and in the work of a heart.' },
      fibres: { name: 'Long fibres', line: 'They carry what one region says to another.', story: 'They do for a brain what the road does for a package. They calculate nothing, they only carry, and keeping them ready takes far more than all the calculating does.' },
      region: { name: 'A region', line: 'A part of the sheet that does its own share of the work.', story: 'Most of what a region needs, it gets from cells close by. Only a few fibres go far. A chip is laid out the same way: short wires by the billion, and few long ones.' }
    },
    chip: {
      sheet: { name: 'The sheet', line: 'About {thick} mm thick, and folded to fit.', story: 'It is most of the brain\'s weight, but holds only about {cells} of its {all} billion nerve cells; most others sit in the small brain at the back. A chip is far thinner still where it thinks, and has to stay flat.' },
      cut: { name: 'Cut open', line: 'Dark: cells. Pale, under them: fibres.', story: 'The cells lie outside and their wiring inside, so two cells on both sides of a fold are close. A chip does it the other way round: its switches lie at the bottom, and its wires over them.' }
    },
    blocks: {
      contact: { name: 'A contact', line: 'Two cells touch here. How strongly, is what is remembered.', story: 'Its other name is synapse. A strong one passes on more of a signal than a weak one, so to use the memory is to calculate with it, and nothing has to be fetched. Memory that adds goes the same way.' },
      ending: { name: 'Another cell\'s ending', line: 'It passes a pulse on, though often it does not.', story: 'What comes along the fibre does not cross by itself: the ending has to let go of a little matter, and often it does not. The brain lives with that. A chip that lost so much on its way would be thrown away.' },
      branch: { name: 'A branch of one cell', line: 'It gathers what all its contacts bring.', story: 'Whatever comes in at its contacts runs together here and on toward the cell\'s body. That is the adding: no adder does it, the branch does, by being one piece.' }
    },
    gate: {
      body: { name: 'Where it decides', line: 'If enough comes in at once, it fires.', story: 'What all branches bring meets here. Below a certain point nothing happens, over it a whole pulse goes out, never half of one. That is what it has in common with a gate: many may come in, but one clear answer goes out.' },
      listens: { name: 'Its branches', line: 'Thousands of other cells speak to it here.', story: 'All these branches only listen. A gate has two wires for that. So one cell stands for far more than one gate, and nobody knows yet how many.' },
      speaks: { name: 'Its fibre', line: 'One pulse runs out, and is made new at every gap.', story: 'The pale sleeves of fat keep the pulse in. Between them are gaps, and in each the pulse is made as strong as it was. Long wires on a chip have the same helpers, for the same reason.' }
    },
    switch: {
      arm: { name: 'An arm', line: 'It carries {charges} charges, and feels the push.', story: 'The gate has four arms, and each carries {charges} charges. When the voltage changes all of them slide outward, and pull the middle open. Because they are joined, a small push is enough. That is what a transistor cannot do.' },
      middle: { name: 'The way through', line: 'Shut it is too narrow for salt, open it is not.', story: 'In a transistor nothing moves but electrons, and the push only changes how easily they pass. Here the switch itself changes its shape. That makes it far slower.' },
      joined: { name: 'Joined charges', line: 'Seven that move as one, as in a nerve.', story: 'One charge alone feels little of the push, and the warmth shakes it about. Seven joined ones feel it seven times as much, and shake no more than one. Labs have made switches a little like this, and still argue about how they work.' },
      fat: { name: 'The skin of the cell', line: 'Two layers of fat that salt cannot cross.', story: 'It does what oxide does in a transistor: it keeps apart what must stay apart, so that a voltage can stand across it. It is only a few billionths of a metre thick, and mends itself.' }
    },
    atom: {
      salt: { name: 'Sodium', line: 'One grain of salt that carries one charge.', story: 'It is what crosses when a nerve fires. It drags its water along. For the same push an electron in silicon goes about {easier} million times as fast. But no wire is needed: salt water is everywhere.' },
      coat: { name: 'Its coat of water', line: 'Most grains wear {waters} waters.', story: 'Water clings to a charge. To pass the gate the grain has to slip out of most of its coat, and the gate is just wide enough that it is worth it. So it lets sodium through and keeps most else out.' },
      water: { name: 'Water', line: 'Everything here happens in it.', story: 'Water ruins a chip, and a brain is mostly made of it. By itself it hardly carries a current. With salt in it, it does, and it brings the food and takes the heat as well.' }
    }
  }
};
