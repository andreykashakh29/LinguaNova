// Тест уровня: 20 вопросов от A1 до B2. a — индекс правильного ответа.
export const QUESTIONS = [
  { lvl: 'A1', q: 'My name ___ Anna.', o: ['am', 'is', 'are', 'be'], a: 1, e: 'С he/she/it и именами — is.' },
  { lvl: 'A1', q: '«Яблоко» по-английски:', o: ['an orange', 'an apple', 'a pear', 'a plum'], a: 1, e: 'apple — яблоко; перед гласной — an.' },
  { lvl: 'A1', q: 'They ___ from Kazakhstan.', o: ['is', 'am', 'are', 'be'], a: 2, e: 'С they — are.' },
  { lvl: 'A1', q: 'I ___ coffee every morning.', o: ['drink', 'drinks', 'drinking', 'am drink'], a: 0, e: 'Present Simple, I — без -s.' },
  { lvl: 'A1', q: 'Where ___ you live?', o: ['does', 'do', 'are', 'is'], a: 1, e: 'Вопрос в Present Simple с you — do.' },
  { lvl: 'A2', q: 'Yesterday we ___ to the cinema.', o: ['go', 'goes', 'went', 'gone'], a: 2, e: 'Yesterday → Past Simple: went.' },
  { lvl: 'A2', q: 'Look! It ___ .', o: ['rains', 'is raining', 'rain', 'rained'], a: 1, e: 'Look! — действие сейчас: Present Continuous.' },
  { lvl: 'A2', q: 'This bag is ___ than that one.', o: ['heavy', 'more heavy', 'heavier', 'heaviest'], a: 2, e: 'Сравнение короткого прилагательного: heavier.' },
  { lvl: 'A2', q: '«Посадочный талон» в аэропорту:', o: ['boarding pass', 'ticket office', 'luggage', 'gate'], a: 0, e: 'boarding pass — посадочный талон.' },
  { lvl: 'A2', q: 'There isn\'t ___ milk in the fridge.', o: ['some', 'any', 'many', 'a'], a: 1, e: 'В отрицаниях — any.' },
  { lvl: 'B1', q: 'I have lived here ___ 2019.', o: ['for', 'since', 'from', 'during'], a: 1, e: 'Since + точка во времени.' },
  { lvl: 'B1', q: 'If it rains tomorrow, we ___ at home.', o: ['stay', 'will stay', 'would stay', 'stayed'], a: 1, e: 'First Conditional: if + present, will + глагол.' },
  { lvl: 'B1', q: 'Have you ever ___ sushi?', o: ['eat', 'ate', 'eaten', 'eating'], a: 2, e: 'Present Perfect: have + 3-я форма (eaten).' },
  { lvl: 'B1', q: 'The museum ___ in 1890.', o: ['built', 'was built', 'is building', 'has built'], a: 1, e: 'Пассив в прошлом: was built.' },
  { lvl: 'B1', q: '«I\'m looking forward to ___ you.»', o: ['see', 'seeing', 'saw', 'be seen'], a: 1, e: 'look forward to + -ing.' },
  { lvl: 'B2', q: 'If I ___ more time, I would travel more.', o: ['have', 'had', 'would have', 'will have'], a: 1, e: 'Second Conditional: if + past.' },
  { lvl: 'B2', q: 'She suggested ___ a taxi.', o: ['to take', 'taking', 'take', 'took'], a: 1, e: 'suggest + -ing.' },
  { lvl: 'B2', q: 'By the time we arrived, the film ___ .', o: ['started', 'has started', 'had started', 'starts'], a: 2, e: 'Действие до другого в прошлом: Past Perfect.' },
  { lvl: 'B2', q: '«Wound» в медицине означает:', o: ['рана', 'боль', 'лекарство', 'повязка'], a: 0, e: 'wound [wuːnd] — рана.' },
  { lvl: 'B2', q: 'I wish I ___ that yesterday.', o: ['didn\'t say', 'hadn\'t said', 'wouldn\'t say', 'don\'t say'], a: 1, e: 'Сожаление о прошлом: wish + Past Perfect.' }
];

export function levelFromScore(answers) {
  // уровень = самый высокий, где верно ≥ 3 из 5 и все предыдущие тоже пройдены
  const order = ['A1', 'A2', 'B1', 'B2'];
  let level = 'A0';
  for (const L of order) {
    const qs = answers.filter((x) => x.lvl === L);
    const ok = qs.filter((x) => x.ok).length;
    if (ok >= 3) level = L; else break;
  }
  return level === 'A0' ? 'A1 (начальный)' : level;
}
