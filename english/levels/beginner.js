/* English Steps · Beginner (about A1–A2). Sinhala always shown, slower voice.
   Format: see "THE COURSE" in index.html. Run the tests after any change: node --test "english/tests/*.test.mjs" */
(globalThis.STEPS = globalThis.STEPS || {}).beginner = {
  id: 'beginner', code: 'b', t: 'Beginner', ts: 'ආරම්භක', si: 'always', min: 3, rate: 0.8,
  for: ['New to English, or just starting. Short words and slow voices.', 'ඉංග්‍රීසි අලුත් අයට හෝ දැන් පටන් ගන්න අයට. කෙටි වචන සහ හෙමින් කතා කරන කටහඬ.'],
  cast: {
    mia:  { n: 'Mia', r: 'Cafe worker', bg: '#ffd6e7', sk: '#f2c9a8', h: '#7a4528', st: 'long', sh: '#ff4fa3', p: 1 },
    tom:  { n: 'Tom', r: 'New friend', bg: '#d6e4ff', sk: '#dca57a', h: '#2b2b2b', st: 'short', sh: '#2f80ff', p: 0.7 },
    nina: { n: 'Nina', r: 'Neighbor', bg: '#e3d6ff', sk: '#c68a5e', h: '#1f1410', st: 'bun', sh: '#7c4dff', p: 0.95 }
  },
  sections: [
    { t: 'Getting started', ts: 'පටන් ගමු', sub: 'Order at a cafe', subs: 'කැෆේ එකක ඇණවුම් කරන්න', lv: 1, units: [
      { id: 'hello', t: 'Hello and goodbye', ts: 'ආයුබෝවන් සහ ගිහින් එන්නම්',
        tip: ['Smile and say hello. "Nice to meet you" is perfect for a new person.', 'හිනාවෙලා හෙලෝ කියන්න. අලුත් කෙනෙකුට "Nice to meet you" කියන එක හරිම හොඳයි.'],
        w: [['hello', 'හෙලෝ', 'ආයුබෝවන් / හෙලෝ'], ['goodbye', 'ගුඩ්බායි', 'ගිහින් එන්නම්'], ['good morning', 'ගුඩ් මෝනිං', 'සුබ උදෑසනක්'], ['name', 'නේම්', 'නම'],
             ['friend', 'ෆ්‍රෙන්ඩ්', 'යාළුවා'], ['nice to meet you', 'නයිස් ටු මීට් යූ', 'ඔබව හමුවීම සතුටක්'], ['how are you', 'හව් ආර් යූ', 'ඔබට කොහොමද'],
             ['fine', 'ෆයින්', 'හොඳින්'], ['thank you', 'තැන්ක් යූ', 'ස්තූතියි'], ['see you', 'සී යූ', 'පස්සේ හමුවෙමු']],
        story: { t: 'A new friend', ts: 'අලුත් යාළුවෙක්', lines: [
          { who: 'mia', en: 'Good morning! I am Mia.', si: 'සුබ උදෑසනක්! මම මියා.' },
          { who: 'tom', en: 'Hello, Mia. My name is Tom.', si: 'හෙලෝ මියා. මගේ නම ටොම්.' },
          { who: 'mia', en: 'Nice to meet you, Tom.', si: 'ඔබව හමුවීම සතුටක්, ටොම්.' },
          { who: 'tom', en: 'Nice to meet you too. How are you?', si: 'ඔබව හමුවීමත් සතුටක්. ඔබට කොහොමද?' },
          { who: 'mia', en: 'I am fine, thank you. I have to go to work now.', si: 'මම හොඳින්, ස්තූතියි. මට දැන් වැඩට යන්න ඕන.' },
          { who: 'tom', en: 'Goodbye, Mia! See you!', si: 'ගිහින් එන්න, මියා! පස්සේ හමුවෙමු!' }],
          qs: [
            { after: 1, q: 'What is his name?', qs: 'එයාගේ නම මොකක්ද?', a: 'Tom', as: 'ටොම්', no: ['Mia', 'Nina'] },
            { after: 4, q: 'How is Mia?', qs: 'මියාට කොහොමද?', a: 'She is fine.', as: 'එයා හොඳින්.', no: ['She is sad.', 'She is sick.'] },
            { after: 5, q: 'Where is Mia going?', qs: 'මියා යන්නේ කොහෙද?', a: 'To work', as: 'වැඩට', no: ['To school', 'Home'] }] },
        scene: { t: 'At the door', ts: 'දොර ළඟ', hear: 1, lines: [
          { who: 'nina', en: 'Hi! I am Nina. I live next door.', si: 'හායි! මම නීනා. මම ඉන්නේ ළඟ ගෙදර.' },
          { who: 'tom', en: 'Hello, Nina. I am Tom.', si: 'හෙලෝ නීනා. මම ටොම්.' },
          { who: 'nina', en: 'Nice to meet you, Tom. How are you today?', si: 'ඔබව හමුවීම සතුටක්, ටොම්. අද ඔබට කොහොමද?' },
          { who: 'tom', en: 'I am very well, thank you. Goodbye for now!', si: 'මම හරිම හොඳින්, ස්තූතියි. දැනට ගිහින් එන්නම්!' }],
          qs: [
            { q: 'Who is Nina?', qs: 'නීනා කවුද?', a: 'A neighbor', as: 'ළඟ ගෙදර කෙනෙක්', no: ['A teacher', 'A doctor'] },
            { q: 'How is Tom today?', qs: 'අද ටොම්ට කොහොමද?', a: 'Very well', as: 'හරිම හොඳින්', no: ['Tired', 'Hungry'] },
            { q: 'What does Tom say at the end?', qs: 'අන්තිමට ටොම් මොකක්ද කියන්නේ?', a: 'Goodbye for now!', as: 'දැනට ගිහින් එන්නම්!', no: ['Good morning!', 'Thank you!'] }] },
        call: { who: 'mia', tip: ['Mia from the cafe calls to say hello. Answer in short, full sentences.', 'කැෆේ එකේ මියා හෙලෝ කියන්න කතා කරනවා. කෙටි, සම්පූර්ණ වාක්‍යවලින් පිළිතුරු දෙන්න.'],
          hi: ['Hi! This is Mia. I am new here.', 'හායි! මේ මියා. මම මෙහෙට අලුත්.'], bye: ['It was nice to talk to you. Goodbye!', 'ඔබ එක්ක කතා කරන්න ලැබුණ එක සතුටක්. ගිහින් එන්නම්!'],
          turns: [
            { q: 'Hello! How are you?', qs: 'හෙලෝ! ඔබට කොහොමද?', a: 'I am fine, thank you. How are you?', as: 'මම හොඳින්, ස්තූතියි. ඔබට කොහොමද?', k: ['fine', 'thank you'],
              good: ['I am fine too, thank you!', 'මමත් හොඳින්, ස්තූතියි!'], more: ['Say how you are, in a full sentence. For example: I am fine.', 'ඔබට කොහොමද කියලා සම්පූර්ණ වාක්‍යයකින් කියන්න. උදාහරණයක්: I am fine.'] },
            { q: 'What is your name?', qs: 'ඔබේ නම මොකක්ද?', a: 'My name is Anna. Nice to meet you.', as: 'මගේ නම ඇනා. ඔබව හමුවීම සතුටක්.', k: ['my name is'],
              good: ['What a nice name!', 'හරිම ලස්සන නමක්!'], more: ['Start with: my name is...', 'මෙහෙම පටන් ගන්න: my name is...'] },
            { q: 'Nice to meet you!', qs: 'ඔබව හමුවීම සතුටක්!', a: 'Nice to meet you too.', as: 'ඔබව හමුවීමත් සතුටක්.', k: ['nice', 'meet'],
              good: ['Thank you!', 'ස්තූතියි!'], more: ['You can say: nice to meet you too.', 'ඔබට කියන්න පුළුවන්: nice to meet you too.'] }] },
        write: { q: 'Write hello to a new friend. Say your name.', qs: 'අලුත් යාළුවෙකුට හෙලෝ ලියන්න. ඔබේ නම කියන්න.', a: 'Hello! My name is Anna. Nice to meet you.', as: 'හෙලෝ! මගේ නම ඇනා. ඔබව හමුවීම සතුටක්.', k: ['hello', 'name'] } }
    ] },
    { t: 'Talk about yourself', ts: 'ඔබ ගැන කතා කරන්න', sub: 'Clothes, guests, classmates, jobs and home', subs: 'ඇඳුම්, අමුත්තන්, පන්තියේ අය, රැකියා සහ ගෙදර', lv: 2, units: [] }
  ]
};
