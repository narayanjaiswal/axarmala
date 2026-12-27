// Prefer the book's topic over incidental instructions on an inside page.
const topics:[RegExp,string][]=[
  [/\b(trac(e|ing)|handwriting|sulekh|letter formation)\b|सुलेख/,'Following a line helps your child practise pencil control. Try covering the example and asking them to make the same shape on their own.'],
  [/\b(crafts?|scissors?|cutting|glue|origami)\b/,'Planning where to cut, fold or stick gives your child practice coordinating both hands and following steps in order. Ask what they need to do first.'],
  [/\b(clock|clocks|telling time|time telling)\b/,'Connecting clock faces to familiar routines makes time easier to understand. Ask your child to show when they wake up or leave for school.'],
  [/\b(phonics|matra|reading|syllables?)\b|मात्रा|पढ़/,'Connecting written symbols with sounds helps your child work out unfamiliar words. Read one word together and look for the same sound in another.'],
  [/\b(addition|subtraction|multiplication|division|fractions?|maths?|mathematics|times tables|place value|counting|numbers?)\b/,'Talking through a number problem gives your child practice choosing a strategy and checking the answer. Ask them to show their thinking with drawings or everyday objects.'],
  [/\b(patterns?|mazes?|reasoning|logic|puzzles?)\b/,'Looking for clues helps your child practise planning and changing direction when an idea doesn’t work. Ask which clue helped them decide what to try next.'],
  [/\b(shapes?|geometry)\b/,'Comparing sides and corners helps children recognise a shape even when it changes size or turns around. Ask your child to find the same shape around the room.'],
  [/\b(photography|camera)\b/,'Choosing what to include in a picture encourages careful observation. Ask your child how the picture changes when they move closer.'],
  [/\b(grammar|punctuation|sentences?|verbs?|nouns?|vyakaran)\b|व्याकरण/,'Noticing how words fit together helps your child express ideas clearly. Ask them to change one word and explain how the meaning changes.'],
  [/\b(alphabet|letters?|words?|french|english|hindi|vocabulary)\b/,'Using a new word in a familiar situation gives your child a way to remember its meaning. Try using one word from the page in a conversation today.'],
  [/\b(science|experiments?|animals?|plants?|earth|space|habitats?)\b/,'Comparing what they expect with what they observe gives children practice explaining ideas with evidence. Ask what surprised them and what they noticed.']
];

export function learningBenefit(...parts:(string|undefined)[]){
  for(const part of parts){
    const text=(part||'').toLowerCase().replace(/[_-]+/g,' ');
    const match=topics.find(([pattern])=>pattern.test(text));
    if(match) return match[1];
  }
  return 'Explaining a choice helps your child practise recalling details and putting ideas into words. After one activity, ask them to show you how they worked it out.';
}
