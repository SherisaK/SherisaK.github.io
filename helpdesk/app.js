const KEY = 'help-desk';
const COLUMNS = ['New', 'In progress', 'Fixed'];

// Quick checks a teacher can try before anyone has to walk over.
const TIPS = {
  'Projector': ['Check that the cable is firmly in at both ends.', 'On Windows, press the Windows key and P, then choose Duplicate.', 'Check that the projector is set to the right input.'],
  'Wi-Fi': ['Turn Wi-Fi off and on again on the device.', 'See if another device in the room can connect.', 'Move closer to the access point and try again.'],
  'Printer': ['Check for paper, a paper jam or a warning light.', 'Make sure the right printer is chosen.', 'Turn the printer off, wait ten seconds, then turn it on.'],
  'Computer': ['Save your work if you can, then restart.', 'Check that the power cable and the socket are on.', 'Write down any error message you see.'],
  'Something else': ['Write down exactly what you see, including any error message.']
};

const samples = () => [
  { id: 1, room: 'Lab 1', type: 'Projector', detail: 'Screen says No signal.', urgent: true, status: 'New', at: daysAgo(0) },
  { id: 2, room: 'Room 6', type: 'Wi-Fi', detail: 'Tablets connect, then drop after a minute.', urgent: false, status: 'New', at: daysAgo(1) },
  { id: 3, room: 'Office', type: 'Printer', detail: 'Pages come out with a black line.', urgent: false, status: 'In progress', at: daysAgo(2) },
  { id: 4, room: 'Room 2', type: 'Computer', detail: 'Would not turn on.', urgent: false, status: 'Fixed', fix: 'Loose power cable. Replaced it.', at: daysAgo(5) }
];

let reports = store.load(KEY, samples);
const save = () => store.save(KEY, reports);

function move(report, status) { report.status = status; save(); draw(); }

function actions(r) {
  if (r.status === 'New') return h('button', { type: 'button', onclick: () => move(r, 'In progress') }, 'Start work');
  if (r.status === 'Fixed') return h('button', { type: 'button', onclick: () => move(r, 'In progress') }, 'Reopen');
  const fix = h('input', { required: true, maxlength: 200 });
  return h('form', {
    onsubmit: (e) => { e.preventDefault(); r.fix = fix.value.trim(); move(r, 'Fixed'); }
  }, h('label', { class: 'full' }, 'How was it fixed?', fix), h('div', { class: 'full' }, h('button', { class: 'go' }, 'Mark as fixed')));
}

function draw() {
  $('board').replaceChildren(...COLUMNS.map((name) => {
    // Urgent reports first, then the ones that have waited longest.
    const items = reports.filter((r) => r.status === name).sort((a, b) => b.urgent - a.urgent || a.at - b.at);
    return h('section', { class: 'col' },
      h('h3', null, `${name} (${items.length})`),
      items.length ? items.map((r) => h('article', { class: 'item' },
        h('h3', null, `${r.room}: ${r.type}`),
        r.urgent && r.status !== 'Fixed' && h('span', { class: 'tag warn' }, 'Stopping a class'),
        h('p', null, r.detail),
        r.status === 'Fixed' && r.fix && h('p', null, h('strong', null, 'Fix: '), r.fix),
        h('p', { class: 'soft' }, 'Reported ' + day(r.at)),
        actions(r))) : h('p', { class: 'soft' }, 'Nothing here.'));
  }));
}

function drawTips() {
  $('tips').replaceChildren(h('strong', null, 'Try this first'), h('ul', null, TIPS[$('type').value].map((t) => h('li', null, t))));
}

$('type').append(...Object.keys(TIPS).map((t) => h('option', null, t)));
$('type').addEventListener('change', drawTips);
$('report').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(e.target));
  reports.push({ id: Math.max(0, ...reports.map((r) => r.id)) + 1, room: f.room, type: f.type, detail: f.detail, urgent: 'urgent' in f, status: 'New', at: Date.now() });
  save();
  e.target.reset();
  drawTips();
  $('sent').hidden = false;
  $('sent').textContent = 'Report sent. It is now on the board under New.';
  draw();
});
$('reset').addEventListener('click', () => { reports = samples(); $('sent').hidden = true; save(); draw(); });
drawTips();
draw();
