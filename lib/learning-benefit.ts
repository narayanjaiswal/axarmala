// Prefer the book's topic over incidental instructions on an inside page.
const topics:[RegExp,string][]=[
  [/\b(manners|empathy|kindness|morals|feelings|fair and kind)\b/,'Thinking about another person’s feelings asks your child to pause and consider a different point of view. Ask how each person might feel and what they could do next.'],
  [/\b(trac(e|ing)|handwriting|sulekh|letter formation)\b|सुलेख/,"Tracing asks your child to focus on the path, remember how a shape begins and guide the pencil around each turn. Cover the example and let them try it from memory."],
  [/\b(crafts?|scissors?|cutting|glue|origami)\b/,"Before cutting or folding, your child has to picture the result and plan the steps. Ask what needs to happen first and what might change if two steps were reversed."],
  [/\b(clock|clocks|telling time|time telling)\b/,"Reading a clock takes attention to two different hands and memory for what each one means. Ask your child to show breakfast time and explain how they chose each position."],
  [/\b(phonics|matra|reading|syllables?)\b|मात्रा|पढ़/,"Reading a word calls on working memory as your child holds the first sounds in mind while blending in the next ones. Try finding the same sounds in a new word."],
  [/\b(addition|subtraction|multiplication|division|fractions?|maths?|mathematics|times tables|place value|counting|numbers?)\b/,"Your child uses working memory to keep track of quantities and reasoning to choose a strategy. Ask them to check an answer by drawing the problem or using objects."],
  [/\b(patterns?|mazes?|reasoning|logic|puzzles?)\b/,"Your child practises flexible thinking by spotting clues, testing an idea and changing course when it does not work. Ask which clue helped them decide what to try next."],
  [/\b(shapes?|geometry)\b/,"Comparing corners and sides gives your child practice with spatial reasoning. Turn a shape sideways and ask how they know it is still the same shape."],
  [/\b(photography|camera)\b/,"Choosing what to include in a photograph calls for selective attention. Ask your child to move closer and explain which details now stand out."],
  [/\b(grammar|punctuation|sentences?|verbs?|nouns?|vyakaran)\b|व्याकरण/,"Your child uses attention and memory to notice how a small change affects a sentence. Try changing one word together and ask how the meaning changes."],
  [/\b(alphabet|letters?|words?|french|english|hindi|vocabulary)\b/,"Recalling a word and using it in a new sentence connects memory with language. Invite your child to use one word from the page in a conversation today."],
  [/\b(science|experiments?|animals?|plants?|earth|space|habitats?)\b/,"Your child practises reasoning by comparing a prediction with what they observe. Ask what surprised them and which detail made them rethink their first idea."]
];

export function learningBenefit(...parts:(string|undefined)[]){
  for(const part of parts){
    const text=(part||'').toLowerCase().replace(/[_-]+/g,' ');
    const match=topics.find(([pattern])=>pattern.test(text));
    if(match) return match[1];
  }
  return 'When your child explains how they finished a task, they practise focusing on key details, recalling the steps and putting ideas into words. After one activity, ask them to show you how they worked it out.';
}
