// Training workbooks: the written activities of a training's participant
// workbook, in the workbook's own words (Roman Urdu) with English beneath.
// Each page opens once its lesson (lessonCode) has been heard.

import { PRIMARY_TEACHER_KEY } from '../course/course.service';

export interface WorkbookOption { value: string; label: string; labelEn: string }

export interface WorkbookField {
  key: string;
  label: string;
  labelEn: string;
  kind: 'text' | 'textarea' | 'choice';
  options?: WorkbookOption[];
  /** Not needed for the page to count as written. */
  optional?: boolean;
}

export interface WorkbookPage {
  key: string;
  number: number;
  lessonCode: string;
  title: string;
  titleEn: string;
  intro: string;
  introEn: string;
  fields: WorkbookField[];
}

const t = (key: string, label: string, labelEn: string, kind: 'text' | 'textarea' = 'textarea', optional = false): WorkbookField =>
  ({ key, label, labelEn, kind, ...(optional && { optional }) });
const choice = (key: string, label: string, labelEn: string, options: WorkbookOption[]): WorkbookField =>
  ({ key, label, labelEn, kind: 'choice', options });

const SCALE: WorkbookOption[] = [1, 2, 3, 4, 5].map((n) => ({
  value: String(n), label: String(n),
  labelEn: n === 1 ? '1 = very weak' : n === 5 ? '5 = very strong' : String(n),
}));
const STRONG: WorkbookOption[] = [
  { value: 'strong', label: '✓ Mazboot', labelEn: '✓ Strong' },
  { value: 'work',   label: '○ Kaam karna hai', labelEn: '○ To work on' },
];
const OUTCOME: WorkbookOption[] = [
  { value: 'yes',     label: 'Haan', labelEn: 'Yes' },
  { value: 'not-yet', label: 'Abhi nahi', labelEn: 'Not yet' },
];

/** "Becoming a Primary Teacher": the participant workbook's activities. */
export const PRIMARY_TEACHER_WORKBOOK: WorkbookPage[] = [
  {
    key: 'why', number: 1, lessonCode: 'PT1-03',
    title: 'Main teacher kyun hoon?', titleEn: 'Why am I a teacher?',
    intro: 'Sirf ek jumla likhein. Yeh aap ke liye hai, kisi ko dikhana zaroori nahi.',
    introEn: 'Write just one sentence. It is for you; no one else needs to see it.',
    fields: [t('why', 'Main teacher kyun hoon?', 'Why am I a teacher?')],
  },
  {
    key: 'acrostic', number: 2, lessonCode: 'PT2-03',
    title: 'TEACHING Acrostic', titleEn: 'TEACHING acrostic',
    intro: 'Har letter ke saamne ek lafz likhein jo teaching ke baare mein aap ke tajurbe ko bayan kare.',
    introEn: 'Beside each letter, write one word that describes your experience of teaching.',
    fields: ['T', 'E', 'A', 'C', 'H', 'I', 'N', 'G'].map((l, i) => t(`${l.toLowerCase()}${i}`, l, `A word starting with ${l}`, 'text')),
  },
  {
    key: 'science-craft-art', number: 3, lessonCode: 'PT2-05',
    title: 'Science, Craft ya Art?', titleEn: 'Science, craft or art?',
    intro: 'Teaching teenon ka combination hai.',
    introEn: 'Teaching is a combination of all three.',
    fields: [t('strength', 'Science, Craft ya Art: main kis mein strong hoon, aur kis par kaam karna hai?', 'Science, craft or art: where am I strong, and what do I need to work on?')],
  },
  {
    key: 'purposes', number: 4, lessonCode: 'PT3-05',
    title: '4 Purposes ke notes', titleEn: 'Notes on the 4 purposes',
    intro: 'In this world, for that world. Har purpose ke liye apni class ki ek misaal likhein, phir label ki jagah behtar language.',
    introEn: 'In this world, for that world. Write one example from your class for each purpose, then better language in place of a label.',
    fields: [
      t('talim',     "1. Ta'lim (Knowledge): meri class ki ek misaal", "1. Ta'lim (knowledge): an example from my class"),
      t('tarbiyah',  '2. Tarbiyah (Character development): meri class ki ek misaal', '2. Tarbiyah (character development): an example from my class'),
      t('care',      '3. Care and Wellbeing: meri class ki ek misaal', '3. Care and wellbeing: an example from my class'),
      t('abilities', '4. Individual Abilities (har bachay ki pehchan, label ke baghair): meri class ki ek misaal', '4. Individual abilities (knowing each child, without labels): an example from my class'),
      t('label1',  'Label (jaise: “Tum Math mein weak ho.”)', 'A label (e.g. "You are weak in Maths.")', 'text'),
      t('better1', 'Main yeh kahunga/kahungi (jaise: “Tumhein abhi yeh concept nahi aaya, hum mil kar kaam karenge.”)', 'What I will say instead (e.g. "You haven\'t got this concept yet; we will work on it together.")'),
      t('label2',  'Ek aur label', 'Another label', 'text', true),
      t('better2', 'Main yeh kahunga/kahungi', 'What I will say instead', 'textarea', true),
    ],
  },
  {
    key: 'audit', number: 5, lessonCode: 'PT3-06',
    title: '4 Purposes Audit', titleEn: '4 purposes audit',
    intro: 'Apni class (ya circle) ko saamne rakhein. 1 = bohat kam, 5 = bohat strong.',
    introEn: 'Think of your class (or circle). 1 = very weak, 5 = very strong.',
    fields: [
      choice('talim', "Ta'lim", "Ta'lim (knowledge)", SCALE),
      choice('tarbiyah', 'Tarbiyah', 'Tarbiyah (character)', SCALE),
      choice('care', 'Care and Wellbeing', 'Care and wellbeing', SCALE),
      choice('abilities', 'Individual Abilities', 'Individual abilities', SCALE),
      t('strongest', 'Kaun sa purpose sab se strong hai, aur kyun?', 'Which purpose is strongest, and why?'),
      t('ignored', 'Kaun sa sab se zyada ignore hota hai?', 'Which one is ignored the most?'),
      t('step', 'Kal se mera ek practical step', 'My one practical step from tomorrow'),
    ],
  },
  {
    key: 'principles', number: 6, lessonCode: 'PT4-03',
    title: '8 Principles: self-check', titleEn: 'The 8 principles: self-check',
    intro: 'Jis par aap mazboot hain wahan ✓, jis par kaam karna hai wahan ○.',
    introEn: 'Mark ✓ where you are strong and ○ where you need to work.',
    fields: [
      ['learning-first', "1. Students' Learning First"],
      ['ihsan', '2. High Standards (Ihsan)'],
      ['honesty', '3. Honesty and Integrity'],
      ['knowledge', '4. Strong Knowledge'],
      ['learning', '5. Continue Learning'],
      ['reflect', '6. Reflect on Practice'],
      ['relationships', '7. Positive Professional Relationships'],
      ['parents', '8. Work with Parents'],
    ].map(([k, l]) => choice(k, l, l, STRONG)),
  },
  {
    key: 'scenarios', number: 7, lessonCode: 'PT4-05',
    title: 'Scenarios: Aap kya karenge?', titleEn: 'Scenarios: what would you do?',
    intro: 'Ek scenario chunein. Apna pehla jumla likhein, aur woh principle jo aap apply kar rahe hain.',
    introEn: 'Choose one scenario. Write your first sentence, and the principle you are applying.',
    fields: [
      choice('scenario', 'Scenario', 'Scenario', [
        { value: 'A', label: 'A: Ek senior colleague aisa teaching method istemal kar rahe hain jis se aap muttafiq nahi.', labelEn: 'A: A senior colleague uses a teaching method you disagree with.' },
        { value: 'B', label: 'B: Class mein group activity chal rahi hai aur teaching assistant ek taraf khali khari hain.', labelEn: 'B: A group activity is running and the teaching assistant is standing idle.' },
        { value: 'C', label: 'C: School gate par ek parent sab ke saamne apne bachay ki complaint shuru kar dete hain.', labelEn: 'C: At the school gate, a parent starts complaining about their child in front of everyone.' },
      ]),
      t('first', 'Mera pehla jumla', 'My first sentence'),
      t('principle', 'Principle', 'The principle I am applying', 'text'),
    ],
  },
  {
    key: 'surprising-event', number: 8, lessonCode: 'PT5-03',
    title: 'Surprising Event', titleEn: 'A surprising event',
    intro: 'Pichlay chand hafton ka ek classroom event yaad karein jis ne aap ko surprise kiya. Bachon ya colleagues ke naam na likhein.',
    introEn: 'Recall a classroom event from the last few weeks that surprised you. Do not write the names of children or colleagues.',
    fields: [
      t('observe', '1. Observe: kya hua?', '1. Observe: what happened?'),
      t('think', '2. Think: kyun hua?', '2. Think: why did it happen?'),
      t('improve', '3. Improve: agli baar main kya mukhtalif karunga/karungi?', '3. Improve: what will I do differently next time?'),
    ],
  },
  {
    key: 'feedback-loop', number: 9, lessonCode: 'PT5-05',
    title: 'Feedback Loop aur 4 Stages', titleEn: 'My feedback loop and the 4 stages',
    intro: 'Aise log chunein jo experienced hon aur aap ke liye mukhlis hon. Feedback mile to: Sunein, Likhein, Try karein, Dobara poochein.',
    introEn: 'Choose people who are experienced and sincere towards you. When you get feedback: listen, write it down, try it, ask again.',
    fields: [
      t('mentor1', 'Mentor 1: naam, kis cheez par feedback lunga/lungi, kab?', 'Mentor 1: name, what I will ask feedback on, and when'),
      t('mentor2', 'Mentor 2: naam, kis cheez par feedback lunga/lungi, kab?', 'Mentor 2: name, what I will ask feedback on, and when', 'textarea', true),
      choice('stage', 'Aaj main kis stage par hoon?', 'Which stage am I at today?', [
        { value: 'idealism', label: 'Idealism: bohat josh, sab kuch badalne ka irada', labelEn: 'Idealism: full of energy, out to change everything' },
        { value: 'survival', label: 'Survival: class sambhalna sab se bara challenge. Yeh failure nahi, safar ka normal hissa hai.', labelEn: 'Survival: managing the class is the biggest challenge. Not failure: a normal part of the journey.' },
        { value: 'competence', label: 'Developing Competence: samajh aane lagta hai ke kaun si strategy kab kaam karti hai', labelEn: 'Developing competence: starting to see which strategy works when' },
        { value: 'growth', label: 'Growth: naye methods ke saath experiment, aur dusron ki madad', labelEn: 'Growth: experimenting with new methods, and helping others' },
      ]),
      t('help', 'Agli stage tak jane ke liye mujhe kya madad chahiye?', 'What help do I need to reach the next stage?'),
    ],
  },
  {
    key: 'feedback-role-play', number: 10, lessonCode: 'PT6-02',
    title: '3-Step Feedback Role Play', titleEn: '3-step feedback role play',
    intro: 'Situation: lesson acha tha, lekin teacher ne poore lesson mein sirf front row ke bachon se sawal pooche. Aap coordinator hain: feedback likhein.',
    introEn: 'Situation: the lesson was good, but the teacher only asked questions to the front row. You are the coordinator: write your feedback.',
    fields: [
      t('strength', '1. Strength, evidence ke saath', '1. A strength, with evidence'),
      t('question', '2. Question jo teacher ko sochne de', '2. A question that lets the teacher think'),
      t('next', '3. One next step', '3. One next step'),
      t('followup', 'Follow-up ki date', 'Follow-up date', 'text'),
      t('after', 'Teacher ne kaisa mehsoos kiya hoga? Kya behtar ho sakta tha?', 'How would the teacher feel? What could be better?'),
    ],
  },
  {
    key: 'pd-record', number: 11, lessonCode: 'PT7-01',
    title: 'Professional Development Record', titleEn: 'Professional development record',
    intro: 'Do goals likhein. Har goal ke saath: kya karna hai, kaise karna hai, kab tak, aur kaun check karega.',
    introEn: 'Write two goals. For each: what to do, how, by when, and who will check.',
    fields: [
      t('g1-what', 'Goal 1 (support staff ke saath behtar kaam): kya karna hai?', 'Goal 1 (working better with support staff): what will I do?'),
      t('g1-how', 'Goal 1: kaise karna hai?', 'Goal 1: how?'),
      t('g1-when', 'Goal 1: kab tak?', 'Goal 1: by when?', 'text'),
      t('g1-who', 'Goal 1: kaun check karega?', 'Goal 1: who will check?', 'text'),
      t('g2-what', 'Goal 2 (meri teaching practice ka ek area): kya karna hai?', 'Goal 2 (one area of my teaching practice): what will I do?'),
      t('g2-how', 'Goal 2: kaise karna hai?', 'Goal 2: how?'),
      t('g2-when', 'Goal 2: kab tak?', 'Goal 2: by when?', 'text'),
      t('g2-who', 'Goal 2: kaun check karega?', 'Goal 2: who will check?', 'text'),
      t('takeaway', 'Aaj ki sab se aham baat jo main yaad rakhunga/rakhungi', 'The most important thing I will remember'),
    ],
  },
  {
    key: 'outcomes', number: 12, lessonCode: 'PT7-02',
    title: 'Learning Outcomes', titleEn: 'Learning outcomes',
    intro: 'Training ke end par wapas dekhein: kya aap yeh kar sakte hain?',
    introEn: 'Look back at the end of the training: can you do these?',
    fields: [
      choice('amanah', 'Main teacher ke role ko Amanah ke taur par samajhta/samajhti hoon.', "I understand the teacher's role as an Amanah.", OUTCOME),
      choice('purposes', 'Main Primary Education ke 4 Purposes bayan kar sakta/sakti hoon.', 'I can explain the 4 purposes of primary education.', OUTCOME),
      choice('principles', 'Main 8 Professional Principles ko scenarios par apply kar sakta/sakti hoon.', 'I can apply the 8 professional principles to scenarios.', OUTCOME),
      choice('plan', 'Main reflection aur feedback se apni practice behtar karne ka plan bana chuka/chuki hoon.', 'I have made a plan to improve my practice through reflection and feedback.', OUTCOME),
    ],
  },
];

/** Workbooks by training key. */
export const WORKBOOKS: Record<string, WorkbookPage[]> = {
  [PRIMARY_TEACHER_KEY]: PRIMARY_TEACHER_WORKBOOK,
};
