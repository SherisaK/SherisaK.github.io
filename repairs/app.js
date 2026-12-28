const KEY = 'repair-tracker';
const STATUSES = ['Received', 'Finding the fault', 'Waiting for parts', 'Ready to collect', 'Collected'];

const samples = () => [
  { id: 1001, customer: 'Asha Example', phone: '000-0001', device: 'Dell Inspiron 15', fault: 'Shuts down after ten minutes. Fan is loud.', cost: 9000, status: 'Ready to collect', added: daysAgo(6) },
  { id: 1002, customer: 'Marcus Sample', phone: '000-0002', device: 'HP Pavilion', fault: 'Cracked screen after a fall.', cost: 38000, status: 'Waiting for parts', added: daysAgo(4) },
  { id: 1003, customer: 'Priya Demo', phone: '000-0003', device: 'Lenovo ThinkPad T480', fault: 'Will not charge unless the cable is held in place.', cost: 12000, status: 'Finding the fault', added: daysAgo(2) },
  { id: 1004, customer: 'Joel Placeholder', phone: '000-0004', device: 'Acer Aspire 5', fault: 'Very slow to start. Wants an SSD.', cost: 22000, status: 'Received', added: daysAgo(0) },
  { id: 1005, customer: 'Nadia Test', phone: '000-0005', device: 'Asus VivoBook', fault: 'Three keys not working.', cost: 15000, status: 'Collected', added: daysAgo(12) }
];

let jobs = store.load(KEY, samples);
let filter = 'Open';

const code = (job) => 'TR-' + job.id;
const save = () => store.save(KEY, jobs);
const tagClass = (s) => 'tag' + (s === 'Ready to collect' ? ' good' : s === 'Waiting for parts' ? ' warn' : '');

function matches(job) {
  const inFilter = filter === 'All' || (filter === 'Open' ? job.status !== 'Collected' : job.status === filter);
  const words = [code(job), job.customer, job.phone, job.device].join(' ').toLowerCase();
  return inFilter && words.includes($('q').value.trim().toLowerCase());
}

function drawFilters() {
  $('filters').replaceChildren(...['Open', ...STATUSES, 'All'].map((name) => h('button', {
    type: 'button', 'aria-pressed': String(name === filter),
    onclick: () => { filter = name; draw(); }
  }, name)));
}

function jobRow(job) {
  const select = h('select', {
    onchange: (e) => { job.status = e.target.value; save(); draw(); }
  }, STATUSES.map((s) => h('option', { selected: s === job.status }, s)));
  return h('li', { class: 'job' },
    h('div', null,
      h('div', { class: 'head' }, h('h3', null, code(job) + ' ' + job.device), h('span', { class: tagClass(job.status) }, job.status)),
      h('p', null, job.fault),
      h('p', { class: 'soft' }, `${job.customer}, ${job.phone}. Came in ${day(job.added)}. Estimate GYD ${Number(job.cost).toLocaleString()}.`)),
    h('label', null, 'Change status', select));
}

function draw() {
  drawFilters();
  const shown = jobs.filter(matches).sort((a, b) => b.id - a.id);
  $('count').textContent = shown.length ? `${shown.length} ${shown.length === 1 ? 'repair' : 'repairs'}` : 'No repairs match. Try another search or choose All.';
  $('list').replaceChildren(...shown.map(jobRow));
}

function show(customer) {
  $('shop').hidden = customer;
  $('customer').hidden = !customer;
  $('shopTab').setAttribute('aria-pressed', String(!customer));
  $('customerTab').setAttribute('aria-pressed', String(customer));
  $('answer').replaceChildren();
}

$('add').addEventListener('submit', (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.target));
  const job = { ...data, cost: Number(data.cost), id: Math.max(1000, ...jobs.map((j) => j.id)) + 1, status: 'Received', added: Date.now() };
  jobs.push(job);
  save();
  e.target.reset();
  $('addBox').open = false;
  $('added').hidden = false;
  $('added').textContent = `Added. Give the customer job number ${code(job)}.`;
  filter = 'Open';
  $('q').value = '';
  draw();
});

// The customer sees progress only: no name, phone or price.
$('check').addEventListener('submit', (e) => {
  e.preventDefault();
  const number = $('code').value.replace(/\D/g, '');
  const job = jobs.find((j) => String(j.id) === number);
  if (!job) {
    $('answer').replaceChildren(h('p', null, 'No repair has that number. Check your receipt; it looks like TR-1003.'));
    return;
  }
  const at = STATUSES.indexOf(job.status);
  $('answer').replaceChildren(
    h('h3', null, `${job.device}: ${job.status.toLowerCase()}`),
    h('ol', { class: 'steps' }, STATUSES.map((s, i) => h('li', { class: i < at ? 'done' : i === at ? 'now' : '', 'aria-current': i === at ? 'step' : null }, s))));
});

$('q').addEventListener('input', draw);
$('shopTab').addEventListener('click', () => show(false));
$('customerTab').addEventListener('click', () => show(true));
$('reset').addEventListener('click', () => { jobs = samples(); filter = 'Open'; $('q').value = ''; $('added').hidden = true; $('answer').replaceChildren(); save(); draw(); });
draw();
