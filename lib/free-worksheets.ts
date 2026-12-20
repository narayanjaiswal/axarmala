const sheets = [
  {"slug":"hindi-naming-words-worksheet","name":"Hindi Naming Words Worksheet – संज्ञा","subject":"Hindi","ageMin":6,"ageMax":9,"description":"Practise संज्ञा with Hindi and English instructions. Copy the word that names a person, place, animal or thing. Circle the names of three animals. Write the names of two things in your room."},
  {"slug":"hindi-action-words-worksheet","name":"Hindi Action Words Worksheet – क्रिया","subject":"Hindi","ageMin":6,"ageMax":9,"description":"Practise क्रिया with Hindi and English instructions. Choose the action that fits. Copy it onto the line. Circle the three action words. Act out an action. Write its name."},
  {"slug":"hindi-describing-words-worksheet","name":"Hindi Describing Words Worksheet – विशेषण","subject":"Hindi","ageMin":6,"ageMax":9,"description":"Practise विशेषण with Hindi and English instructions. Copy the word that describes the colour, size, feel or taste. Circle the two words that describe colour. Describe a fruit you like using two words."},
  {"slug":"hindi-pronouns-worksheet","name":"Hindi Pronouns Worksheet – सर्वनाम","subject":"Hindi","ageMin":6,"ageMax":9,"description":"Practise सर्वनाम with Hindi and English instructions. Choose the pronoun that can replace the name or names. Circle the two pronouns. Write a sentence that starts with हम."},
  {"slug":"hindi-punctuation-worksheet","name":"Hindi Punctuation Worksheet – विराम चिह्न","subject":"Hindi","ageMin":6,"ageMax":9,"description":"Practise विराम चिह्न with Hindi and English instructions. Write । for a statement or ? for a question. Circle the sentence with the correct ending. Write a question and finish it with a question mark."},
  {"slug":"hindi-aa-matra-worksheet","name":"Hindi Aa Matra Worksheet – आ की मात्रा","subject":"Hindi","ageMin":5,"ageMax":8,"description":"Practise आ की मात्रा with Hindi and English instructions. Add the long aa sound to the coloured letter. Write the new word. Circle the words with the aa sign. Write one more word with the aa sign."},
  {"slug":"hindi-rhyming-words-worksheet","name":"Hindi Rhyming Words Worksheet – तुक वाले शब्द","subject":"Hindi","ageMin":5,"ageMax":8,"description":"Practise तुक वाले शब्द with Hindi and English instructions. Say the first word aloud. Pick and copy the word that rhymes. Circle the two words that rhyme. Write a word that rhymes with नाम."},
  {"slug":"hindi-opposite-words-worksheet","name":"Hindi Opposite Words Worksheet – विलोम शब्द","subject":"Hindi","ageMin":5,"ageMax":8,"description":"Practise विलोम शब्द with Hindi and English instructions. Choose and copy the word with the opposite meaning. Circle the pair of opposites. Complete the sentence with the opposite of खुला."},
  {"slug":"hindi-sentence-building-worksheet","name":"Hindi Sentence Building Worksheet – वाक्य बनाओ","subject":"Hindi","ageMin":6,"ageMax":9,"description":"Practise वाक्य बनाओ with Hindi and English instructions. Put the words in order. Finish each sentence with । Circle the sentence that makes sense. Write your own sentence using फूल."},
  {"slug":"hindi-reading-comprehension-worksheet","name":"Hindi Reading Comprehension Worksheet – मीरा का बगीचा","subject":"Hindi","ageMin":6,"ageMax":9,"description":"Practise मीरा का बगीचा with Hindi and English instructions. Read the story. Write a short answer to each question. Circle the creature in the story. Draw the flower and the butterfly."},
  {"slug":"french-greetings-worksheet","name":"French Greetings Worksheet","subject":"French","ageMin":5,"ageMax":8,"description":"Practise greetings in French with six bilingual cards and a matching game. A friend gives you a gift. What do you say? Say hello to a friend. Ask how they are, then swap roles."},
  {"slug":"french-colours-worksheet","name":"French Colours Worksheet","subject":"French","ageMin":5,"ageMax":8,"description":"Practise colours in French with six bilingual cards and a matching game. Draw three balloons. Colour them bleu, rose and jaune. Point to something green. Say its colour in French."},
  {"slug":"french-numbers-worksheet","name":"French Numbers 1 to 6 Worksheet","subject":"French","ageMin":5,"ageMax":8,"description":"Practise numbers in French with six bilingual cards and a matching game. Draw trois stars and cinq dots. Count them aloud. Hold up four fingers. Ask a grown-up to count in French."},
  {"slug":"french-animals-worksheet","name":"French Animals Worksheet","subject":"French","ageMin":5,"ageMax":8,"description":"Practise animals in French with six bilingual cards and a matching game. Draw an animal from the cards. Write its French name. Make an animal sound. Can someone guess the French word?"},
  {"slug":"french-fruit-worksheet","name":"French Fruit Worksheet","subject":"French","ageMin":5,"ageMax":8,"description":"Practise fruit in French with six bilingual cards and a matching game. Draw two fruits for a picnic. Label each one in French. Take turns naming a fruit. Start with une pomme."},
  {slug:'hindi-alphabet-chart',name:'Hindi Alphabet Chart',subject:'Hindi',ageMin:3,ageMax:6,
    description:'Explore हिन्दी वर्णमाला with vowels, consonants and common joined letters grouped in colourful rows. Point to a letter, say it aloud and find it again in a word.'},
  {slug:'hindi-counting-chart-1-to-100',name:'Hindi Counting Chart 1 to 100',subject:'Hindi numbers',ageMin:5,ageMax:8,
    description:'Count from एक to सौ. Each box pairs a number with its Devanagari numeral and Hindi word. Read across one row at a time, then cover the words and try again.'},
  {slug:'multiplication-tables-chart-2-to-20',name:'Multiplication Tables Chart 2 to 20',subject:'Maths',ageMin:6,ageMax:9,
    description:'Practise the 2 to 20 times tables with ten multiplication facts per table. Cover the answers as you go, then try the ten mixed questions in the last panel.'},
  {slug:'hindi-letter-am-tracing-worksheet',name:'Hindi Letter Am (अं) Tracing Worksheet',subject:'Hindi handwriting',ageMin:3,ageMax:6,
    description:'Trace अं on the dotted guides, then write it on your own. Remember the dot above the letter. Find अं in अंगूर (grapes), अंगूठा (thumb) and अंक (number).'},
  {"slug":"hindi-letter-gya-tracing-worksheet","name":"Hindi Letter Gya (ज्ञ) Tracing Worksheet","subject":"Hindi handwriting","ageMin":5,"ageMax":8,"description":"Trace the joined letter ज्ञ with dotted guides, then write it independently. Read three Hindi words that use ज्ञ and learn their meanings."},
  {"slug":"parts-of-a-plant-worksheet-set-1","name":"Parts of a Plant Worksheet – Set 1","subject":"Science","ageMin":5,"ageMax":8,"description":"Label a flowering plant using the word bank. Follow the lines to the flower, leaf, stem and roots, then match each part to its job."},
  {"slug":"days-months-and-seasons-worksheet-set-1","name":"Days, Months and Seasons Worksheet – Set 1","subject":"General knowledge","ageMin":5,"ageMax":8,"description":"Complete the calendar sequences, count days and months, and choose a season for each weather clue."},
  {"slug":"singular-and-plural-worksheet-set-1","name":"Singular and Plural Worksheet – Set 1","subject":"English","ageMin":6,"ageMax":9,"description":"Turn one into many with regular plurals, spelling changes and irregular words. Practise nouns such as box, baby and child."},
  {"slug":"hindi-find-letter-ee-worksheet","name":"Find the Hindi Letter Ee (ई) Worksheet","subject":"Hindi","ageMin":3,"ageMax":6,"description":"Spot ई among similar Hindi letters, count your circles and find the words that begin with ई."},
  {"slug":"roman-numerals-1-to-500-worksheet-set-1","name":"Roman Numerals 1 to 500 Worksheet – Set 1","subject":"Maths","ageMin":8,"ageMax":11,"description":"Convert numbers to Roman numerals and back again. Use the symbol guide to practise tricky pairs such as IV, XL and CD."},
  {"slug":"missing-numbers-101-to-200-worksheet-set-1","name":"Missing Numbers 101 to 200 Worksheet – Set 1","subject":"Maths","ageMin":5,"ageMax":8,"description":"Fill the gaps in a hundred chart from 101 to 200. Count across each row by ones and down each column by tens."},
  {"slug":"festivals-of-india-worksheet-set-1","name":"Festivals of India Worksheet – Set 1","subject":"General knowledge","ageMin":6,"ageMax":9,"description":"Match festival traditions to their names, from lighting diyas to arranging flower carpets. Draw a celebration and write about it."},
  {"slug":"counting-money-notes-up-to-1000-rupees-set-1","name":"Counting Money Notes up to 1000 Rupees – Set 1","subject":"Maths","ageMin":7,"ageMax":10,"description":"Add the values of colourful practice notes in each row. Work with Indian rupee amounts up to ₹1,000 and calculate the change from a purchase."}
];

export function freeWorksheets(country:string,query='') {
  const terms=query.toLowerCase().trim().slice(0,100).split(/\s+/);
  return sheets.filter(s=>{
    const text=[s.name,s.subject,s.description,'free worksheets printable pdf'].join(' ').toLowerCase();
    return terms.every(t=>text.includes(t));
  }).map(s=>({
    ...s,language:s.subject==='French'?'French':s.slug.startsWith('hindi-')?'Hindi':'English',id:'free-'+s.slug,kind:'WORKSHEET' as const,published:true,pages:1,
    coverUrl:'/worksheet-previews/'+s.slug+'-preview.webp',
    previewUrl:null,pdfPath:null,
    prices:[{countryCode:country,amount:0,compareAt:null,country:{currency:'USD'}}]
  }));
}
