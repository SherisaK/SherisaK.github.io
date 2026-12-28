const KEY = 'csec-practice';

// [subject, topic, question, model answer]
const QUESTIONS = [
  ['Information Technology', 'Hardware', 'State one difference between RAM and ROM.', 'RAM is volatile: it loses its contents when the power goes off. ROM is non-volatile: it keeps its contents.'],
  ['Information Technology', 'Hardware', 'What is the job of the control unit in the CPU?', 'It directs the other parts of the computer. It fetches and decodes instructions, then sends signals so they are carried out.'],
  ['Information Technology', 'Data', 'Explain the difference between validation and verification.', 'Validation checks that data is reasonable and follows the rules, such as a range check. Verification checks that data was copied or entered correctly, such as double entry.'],
  ['Information Technology', 'Data', 'Convert the binary number 1011 to decimal. Show your working.', '8 + 0 + 2 + 1 = 11.'],
  ['Information Technology', 'Databases', 'What is the purpose of a primary key?', 'It uniquely identifies each record in a table, so no two records can be confused.'],
  ['Information Technology', 'Networks', 'Give one difference between a LAN and a WAN.', 'A LAN covers a small area such as one building. A WAN covers a large area, such as a country, and connects smaller networks.'],
  ['Information Technology', 'Programming', 'When would you use a FOR loop instead of a WHILE loop?', 'Use a FOR loop when you know how many times to repeat. Use a WHILE loop when repeating depends on a condition.'],
  ['Biology', 'Cells', 'Name two structures found in a plant cell but not in an animal cell.', 'Any two of: cell wall, chloroplasts, large permanent central vacuole.'],
  ['Biology', 'Cells', 'Define osmosis.', 'The movement of water molecules from a region of higher water potential to a region of lower water potential, through a selectively permeable membrane.'],
  ['Biology', 'Nutrition', 'Write the word equation for photosynthesis.', 'Carbon dioxide + water → glucose + oxygen, in the presence of light energy and chlorophyll.'],
  ['Biology', 'Nutrition', 'What does the enzyme amylase do?', 'It breaks down starch into maltose.'],
  ['Biology', 'Transport', 'State two ways red blood cells are suited to carrying oxygen.', 'Any two of: they contain haemoglobin; their biconcave shape gives a large surface area; they have no nucleus, which leaves more room for haemoglobin.'],
  ['Biology', 'Transport', 'Why does the left ventricle have a thicker wall than the right ventricle?', 'It pumps blood all the way around the body, so it must create a higher pressure. The right ventricle only pumps blood to the lungs.'],
  ['Biology', 'Ecology', 'Why do food chains rarely have more than four or five trophic levels?', 'Energy is lost at every level, for example as heat from respiration and in waste, so too little is left to support more levels.'],
  ['Chemistry', 'Atomic structure', 'An atom has 11 protons and 12 neutrons. Give its atomic number and mass number.', 'Atomic number 11, mass number 23. It is sodium.'],
  ['Chemistry', 'Atomic structure', 'What are isotopes?', 'Atoms of the same element with the same number of protons but different numbers of neutrons.'],
  ['Chemistry', 'Bonding', 'Why does solid sodium chloride not conduct electricity, although it does when molten?', 'In the solid the ions are held in fixed positions. When it melts, the ions are free to move and carry the current.'],
  ['Chemistry', 'Bonding', 'What is a covalent bond?', 'A bond formed when two atoms share one or more pairs of electrons.'],
  ['Chemistry', 'Acids and bases', 'What is formed when an acid reacts with a metal carbonate?', 'A salt, water and carbon dioxide.'],
  ['Chemistry', 'Rates of reaction', 'Explain why raising the temperature speeds up a reaction.', 'Particles gain kinetic energy and move faster. They collide more often, and more of the collisions have at least the activation energy.'],
  ['Chemistry', 'The mole', 'How many moles are in 36 g of water? (H = 1, O = 16)', 'The molar mass of water is 18 g per mole, so 36 ÷ 18 = 2 moles.']
].map(([subject, topic, ask, model], id) => ({ id, subject, topic, ask, model }));

const MARKS = [['I got it', 2], ['Partly', 1], ['Not yet', 0]];
const SUBJECTS = [...new Set(QUESTIONS.map((q) => q.subject))];
const empty = () => ({ subject: SUBJECTS[0], scores: {} });

let data = store.load(KEY, empty);
let last = null;

// Unanswered questions come first, then the ones with the lowest marks.
// The question just answered waits its turn.
function next() {
  const rank = (q) => (q.id in data.scores ? data.scores[q.id] + 1 : 0);
  const pool = QUESTIONS.filter((q) => q.subject === data.subject);
  const rest = pool.filter((q) => q.id !== last);
  return rest.sort((a, b) => rank(a) - rank(b) || a.id - b.id)[0];
}

function drawCard(focus) {
  const q = next();
  const answer = h('textarea', { id: 'answer', placeholder: 'Type your answer' });
  const show = h('button', { type: 'button', class: 'go' }, 'Compare with the model answer');
  const area = h('div', { 'aria-live': 'polite' });
  show.addEventListener('click', () => {
    if (!answer.value.trim()) {
      area.replaceChildren(h('p', { style: 'margin-top:.8rem' }, 'Write something first, even a guess. Trying to recall it is what helps it stick.'));
      answer.focus();
      return;
    }
    answer.readOnly = true;
    show.hidden = true;
    area.replaceChildren(
      h('div', { class: 'model' }, h('h3', null, 'Model answer'), h('p', null, q.model)),
      h('p', null, 'How close were you?'),
      h('div', { class: 'row' }, MARKS.map(([label, mark]) => h('button', {
        type: 'button', onclick: () => { data.scores[q.id] = mark; last = q.id; store.save(KEY, data); draw(true); }
      }, label))));
  });
  $('card').replaceChildren(h('p', { class: 'soft' }, q.topic), h('h2', null, q.ask), h('label', null, 'Your answer', answer), h('div', { style: 'margin-top:.9rem' }, show), area);
  if (focus) answer.focus();
}

function drawTopics() {
  const topics = [...new Set(QUESTIONS.filter((q) => q.subject === data.subject).map((q) => q.topic))].map((topic) => {
    const all = QUESTIONS.filter((q) => q.subject === data.subject && q.topic === topic);
    const done = all.filter((q) => q.id in data.scores);
    const marks = done.reduce((sum, q) => sum + data.scores[q.id], 0);
    return { topic, all: all.length, done: done.length, percent: done.length ? Math.round(marks / (done.length * 2) * 100) : null };
  }).sort((a, b) => (a.percent ?? 101) - (b.percent ?? 101));
  $('topics').replaceChildren(...topics.map((t) => h('li', null,
    h('strong', null, t.topic),
    h('span', null, t.percent === null ? 'Not started' : `${t.percent}%, ${t.done} of ${t.all} answered`),
    h('div', { class: 'track' }, h('div', { class: 'fill', style: `width:${t.percent || 0}%` })))));
}

function draw(focus) {
  $('subjects').replaceChildren(...SUBJECTS.map((s) => h('button', {
    type: 'button', 'aria-pressed': String(s === data.subject),
    onclick: () => { data.subject = s; last = null; store.save(KEY, data); draw(); }
  }, s)));
  drawCard(focus);
  drawTopics();
}

$('reset').addEventListener('click', () => { data = empty(); last = null; store.save(KEY, data); draw(); });
draw();
