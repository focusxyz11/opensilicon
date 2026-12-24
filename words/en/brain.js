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
  back: 'Back to both',
  story: 'Its story in the lab',
  real: 'Real or calculated: {what}',
  from: 'From',
  far: { name: 'How far things have to travel', share: '{far}% of the way' },
  spends: '{n} on moving, for 1 on calculating',
  borrow: {
    back: 'Give it back', whole: 'What did it do to the whole?', where: 'Where is the problem now?', pull: 'Pull it over the line', held: 'Let go of it over today\'s machine.',
    chips: '{alive} of {chips} chips still work', joules: 'joules a word', words: 'words a second', together: 'words a second, all together', before: 'Today\'s machine', wholeName: 'One part from a brain',
    supply: { name: 'Voltage of its switches', at: '{volts} V' }, answers: { name: 'Answers at once', at: '{answers}' },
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
      much: 'a borrowed gate', of: 'at {volts} volts, not {top}'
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
    }
  },
  layers: {
    whole: {
      name: 'The same eight layers, in a brain',
      lead: 'Nobody designed it, yet it has a part for every layer. Drag the line between the two, or go into a layer.',
      brain: 'A brain', machine: 'Today\'s machine',
      keeps: 'The colors mean the same on both sides: blue is at work, cream remembers, grey waits or only carries, orange is on its way, copper brings power. The two do different work, so they are not in the race.',
      guess: 'That a brain has these eight layers at all. They are ours: nature never drew them.'
    },
    mind: {
      name: 'What the words wake', lead: 'Both look back at the words so far to find the next. How a brain does it is mostly not known.',
      brain: 'A web of cells', machine: 'Layers of sums', much: 'a web of cells', of: 'where a machine has layers of sums',
      down: 'The body that keeps it going', next: 'a body',
      keeps: 'That one word wakes many places at once, and that they share places.', guess: 'The web itself: which places a word wakes, and how they agree on the next one. Nobody has seen that.'
    },
    machine: {
      name: 'Fed and cooled', lead: 'Blood brings its power and carries its heat away. The box does it with copper and fans.',
      brain: 'A body, about {watts} watts for its brain', machine: 'A box, up to {boxWatts} watts', much: 'a living body', of: 'where a machine has a box',
      down: 'The brain in his head', next: 'the brain',
      keeps: 'The body, from scans of one man, and both powers. They do not say which is better, for the work is not the same.', guess: 'Where the brain lights up: that is drawn.'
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
      keeps: 'How such a cell is built. The two are partners only by their job: a cell does far more than a gate.', guess: 'The branches of this one, grown by rule. Its pulse is slowed down.'
    },
    switch: {
      name: 'On, or off', lead: 'Its charges move together, so a small push opens it. In a transistor each is alone, and needs about {times} times that.',
      brain: 'A gate of protein, {step} millivolts a step', machine: 'A transistor, {push} millivolts a step', much: 'a gate of protein', of: 'that opens with a small push',
      down: 'What runs through it', next: 'what runs through',
      keeps: 'Every atom of the gate, shut and open, as measured in a bacterium\'s relative of ours. A step is the push that lets nearly three times as much through, for a transistor at its best.', guess: 'The way between shut and open, and where the salt is.'
    },
    atom: {
      name: 'What flows', lead: 'Salt in water, or electrons in silicon. Salt is heavy, and has to slip out of a coat of water to pass.',
      brain: 'Salt in water', machine: 'Electrons in silicon', much: 'salt in water', of: 'where a machine has electrons',
      keeps: 'That a grain of sodium wears {waters} waters.', guess: 'Where each water is. There is also far too much salt here for so little water, so that you find some.'
    }
  },
  labels: { words: 'the words so far', web: 'the web', heart: 'the great vessels', fibres: 'long fibres', region: 'a region', sheet: 'the sheet', cut: 'cut open', contact: 'a contact', branch: 'a branch', body: 'it decides', listens: 'it listens', speaks: 'it speaks', arm: 'an arm', fat: 'fat', joined: 'joined charges', salt: 'sodium', coat: 'its coat' },
  parts: {
    mind: {
      words: { name: 'The words so far', line: 'What has been heard. The next one is still missing.', story: 'The same tablets as in the machine. Each word that comes wakes some places of the web behind it, and what they do together brings up a next word.' },
      web: { name: 'The web', line: 'Places that a word wakes, each joined to its neighbours.', story: 'There is no first layer and no last. One place belongs to many words, and one word to many places, so losing a few places does not lose the word. A machine\'s mind spreads its words over its numbers too.' }
    },
    machine: {
      heart: { name: 'The great vessels', line: 'They bring the brain\'s sugar and air, and take its heat away.', story: 'Power and cooling run in the same pipes here. In the box they are two systems: copper brings the power, and fans blow the heat out.' },
      skin: { name: 'The body', line: 'A brain never comes without one.', story: 'It feeds the brain, cools it, and is its eyes and hands. The box has none of that: somebody else pays for its power and asks its questions.' }
    },
    package: {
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
      salt: { name: 'Sodium', line: 'One grain of salt that carries one charge.', story: 'It is what crosses when a nerve fires. Tens of thousands of times heavier than an electron, so it takes its time, and is soon stopped. But no wire is needed: salt water is everywhere.' },
      coat: { name: 'Its coat of water', line: 'Most grains wear {waters} waters.', story: 'Water clings to a charge. To pass the gate the grain has to slip out of most of its coat, and the gate is just wide enough that it is worth it. So it lets sodium through and keeps most else out.' },
      water: { name: 'Water', line: 'Everything here happens in it.', story: 'Water ruins a chip, and a brain is mostly made of it. It carries the salt, the food and the heat, all in one.' }
    }
  }
};
