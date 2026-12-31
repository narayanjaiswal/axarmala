type Entry = [string,string,string,string,string,string,string,string];
const entries: Entry[] = [
  ["subjects/hindi","Hindi","Hindi worksheets for kids","Practise recognising letters, reading matras and building short Hindi words.","Listen for the first sound","Circle the words that begin with क.","कमल   घर   कलम   केला   आम","Draw another thing beginning with क."],
  ["subjects/maths","Maths","Maths worksheets for kids","Build number sense by counting objects, spotting missing numbers and explaining answers.","Find the missing numbers","Write the numbers that belong in each gap.","12, 13, __, 15, __     •     20, 18, __, 14, __","Make a new number pattern for someone else to finish."],
  ["subjects/english","English","English worksheets for kids","Explore everyday vocabulary, sentence structure and grammar in familiar situations.","One or many?","Circle the verb that fits each sentence.","The dog (runs / run).   The cats (plays / play).","Write a sentence about two birds."],
  ["subjects/reasoning","Reasoning","Logical reasoning worksheets for kids","Look for patterns and practise explaining how you know what comes next.","Pattern detective","Draw the next two shapes in each row.","○ △ ○ △ __ __     •     □ □ ○ □ □ ○ __ __","Make a repeating pattern using three different shapes."],
  ["subjects/science","Science","Science worksheets for kids","Encourage observation with simple investigations using familiar plants and objects.","Look closely at a leaf","Draw a leaf you can see. Add the veins and mark where the stem joins it.","Shape __________     Edge __________","Compare it with another leaf. What is different?"],
  ["subjects/art-and-craft","Art & Craft","Printable craft activities for kids","Turn simple shapes into pictures using crayons, paper and imagination.","Build a paper town","Colour these shapes. Ask an adult to help cut them out.","△     □     ▯     ○     △     □","Arrange the pieces on another sheet. Glue down your town and add windows."],
  ["subjects/french","French","French worksheets for beginners","Learn useful French words by matching them to objects, colours and pictures.","Mes couleurs","Colour each circle using the guide.","rouge = red   •   bleu = blue   •   vert = green","○ bleu          ○ vert          ○ rouge"],
  ["subjects/moral-education","Moral Education","Moral education activities for kids","Talk about kindness, sharing and fairness through situations children recognise.","Room for one more","A new classmate is standing alone while you play. Draw how you could invite them in.","I could say ____________________","How might your classmate feel afterwards?"],
  ["activities-for-3-year-olds","Age 3","Activities for 3 year olds","Try a short pointing and drawing game together. Read the instructions aloud and let your child choose a colour.","Big and small","Draw a big ball and a tiny ball.","Big ball                    Tiny ball","Point to the tiny ball. Colour the big one."],
  ["activities-for-4-year-olds","Age 4","Worksheets for 4 year olds","Practise pencil control and matching through simple shapes and playful marks.","Find the twins","Circle every triangle.","△   □   ○   △   ○   □   △","Draw a square around each circle."],
  ["activities-for-5-year-olds","Age 5","Activity books for 5 year olds","Try a free activity before choosing a longer workbook for early reading, writing or counting.","My little picture book","Draw a picture for each part of your morning.","First                 Next                 Last","Tell the story using all three pictures."],
  ["activities-for-6-year-olds","Age 6","Learning activities for 6 year olds","Combine early reading with counting and drawing to make sense of short word problems.","At the fruit shop","Draw four apples and three bananas.","Apples ____    Bananas ____    Total ____","Cross out two apples. How many pieces of fruit are left?"],
  ["activities-for-7-year-olds","Age 7","Worksheets for 7 year olds","Practise classifying words and using them in complete sentences.","Words in action","Underline the action words and circle the naming words.","jump    garden    rabbit    clap    pencil    skip","Write a sentence using one word from each group."],
  ["activities-for-8-year-olds","Age 8","Educational activities for 8 year olds","Build confidence with multi-step questions and explain how you checked your work.","Plan a picnic","Share 24 sandwiches equally among six friends.","Each friend gets ____ sandwiches.","Two more friends join. How many can each person have now? Show your working."],
  ["lkg-worksheets","LKG","LKG worksheets","Practise letter recognition and counting with quick activities for lower kindergarten.","Look for A","Circle each capital A in the row.","A   B   A   D   V   A   C","Count the letters you circled. Draw that many apples."],
  ["ukg-worksheets","UKG","UKG worksheets","Prepare for Class 1 with short vowel sounds, simple words and early writing.","Fill in the vowel","Complete each word with a, e or i.","c_t (pet)     p_n (for writing)     p_g (animal)","Choose one word and draw its picture."],
  ["nursery-worksheets","Nursery","Nursery worksheets","Explore the first strokes of handwriting with a grown-up. Start with a finger, then try a crayon.","Rainy day lines","Draw a cloud above the dots.","•      •      •      •      •","Draw a line down from every dot to make rain."],
  ["hindi-varnamala-worksheets","Hindi Varnamala","Hindi Varnamala worksheets","Recognise Hindi vowels and consonants by reading, finding and copying letters.","स्वर खोजें","Circle the vowels in the mixed row.","अ   क   आ   म   इ   ई   प   उ","Copy the vowels in order. Say each one aloud."],
  ["hindi-sulekh-practice","Hindi Sulekh","Hindi Sulekh practice","Practise neat Devanagari handwriting with attention to letter size, spacing and the headline.","सुन्दर लिखावट","Copy each word twice. Leave space between words.","कमल       किताब       पानी","Copy this sentence slowly.    यह मेरी किताब है।"],
  ["class-1-maths-worksheets","Class 1 Maths","Class 1 maths worksheets","Practise addition and subtraction within 20 using everyday examples and drawings.","Mango maths","Riya has eight mangoes. She gets five more, then gives three away.","8 + 5 = ____        ____ − 3 = ____","Draw the mangoes that are left."],
  ["school-readiness-activities","School readiness","School readiness activities","Practise listening, following directions and preparing a school bag together.","Pack my school bag","Circle what you would take to school.","pencil    pillow    lunch box    notebook    saucepan","Draw one more item you need. Tell a grown-up why you chose it."],
];

export const guides = entries.map(([path,label,title,intro,activity,instruction,exercise,finish]) => ({
  path,label,title,intro,activity,instruction,exercise,finish,
  group: path.startsWith('subjects/') ? 'subject' : path.startsWith('activities-for-') ? 'age' : 'india',
}));

type Sheet = {subject:string;slug:string;ageMin:number;ageMax:number};
export function matchesGuide(guide:typeof guides[number], sheet:Sheet) {
  const subject = sheet.subject.trim().toLowerCase().replace(/ language$/, '');
  const age = (n:number) => sheet.ageMin <= n && n <= sheet.ageMax;
  if (guide.group === 'age') return age(Number(guide.label.slice(4)));
  if (guide.group === 'subject') {
    const key = guide.label.toLowerCase();
    return subject === key || (key === 'hindi' && subject === 'hindi handwriting') ||
      (key === 'reasoning' && subject === 'logical reasoning') ||
      (key === 'art & craft' && subject === 'art and craft');
  }
  switch(guide.path) {
    case 'lkg-worksheets': return age(4);
    case 'ukg-worksheets': return age(5);
    case 'nursery-worksheets': return age(3);
    case 'hindi-varnamala-worksheets': return subject.startsWith('hindi') && /letter|alphabet|varnamala|vowel|consonant/.test(sheet.slug);
    case 'hindi-sulekh-practice': return subject.startsWith('hindi') && /sulekh|tracing|handwriting|matra/.test(sheet.slug);
    case 'class-1-maths-worksheets': return subject === 'maths' && age(6);
    case 'school-readiness-activities': return sheet.ageMin <= 5 && sheet.ageMax >= 3;
    default: return false;
  }
}
