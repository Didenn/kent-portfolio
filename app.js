document.querySelectorAll('[data-demo]').forEach((button) => {
  button.addEventListener('click', () => {
    document.getElementById(button.dataset.demo).showModal();
  });
});

const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const taskList = document.getElementById('task-list');
const taskSummary = document.getElementById('task-summary');
const storageKey = 'kent-portfolio.study-desk.v1';
let tasks = [];

try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (Array.isArray(saved)) {
    tasks = saved.filter((task) => typeof task?.title === 'string' && typeof task.done === 'boolean');
  }
} catch {
  // The planner still works for the current visit if storage is unavailable.
}

function saveTasks() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(tasks));
  } catch {
    // Keep the in-memory list usable.
  }
}

function updateSummary() {
  const completed = tasks.filter((task) => task.done).length;
  taskSummary.textContent = tasks.length ? `${completed} of ${tasks.length} complete` : 'Your study list is empty.';
}

function renderTasks() {
  taskList.replaceChildren();
  tasks.forEach((task, index) => {
    const row = document.createElement('li');
    const label = document.createElement('label');
    const check = document.createElement('input');
    const title = document.createElement('span');
    const remove = document.createElement('button');

    check.type = 'checkbox';
    check.checked = task.done;
    title.textContent = task.title;
    remove.type = 'button';
    remove.textContent = 'Remove';
    remove.setAttribute('aria-label', `Remove ${task.title}`);

    check.addEventListener('change', () => {
      task.done = check.checked;
      saveTasks();
      updateSummary();
    });

    remove.addEventListener('click', () => {
      tasks.splice(index, 1);
      saveTasks();
      renderTasks();
      const nextRow = taskList.children[Math.min(index, taskList.children.length - 1)];
      (nextRow?.querySelector('button') ?? taskInput).focus();
    });

    label.append(check, title);
    row.append(label, remove);
    taskList.append(row);
  });
  updateSummary();
}

taskForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const title = taskInput.value.trim();
  if (!title) {
    taskInput.focus();
    return;
  }
  tasks.push({ title, done: false });
  saveTasks();
  renderTasks();
  taskForm.reset();
  taskInput.focus();
});
renderTasks();

const week = document.getElementById('week');
const chart = document.getElementById('metrics-chart');
const total = document.getElementById('metrics-total');
const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const sampleHours = [[2, 3.5, 1.5, 3, 4, 2, 1], [1, 2, 4, 2.5, 3.5, 3, 2.5]];

function renderMetrics() {
  const hours = sampleHours[Number(week.value)];
  chart.replaceChildren(...hours.map((duration, index) => {
    const row = document.createElement('li');
    const day = document.createElement('span');
    const track = document.createElement('span');
    const bar = document.createElement('span');
    const value = document.createElement('span');

    day.textContent = days[index];
    track.className = 'bar-track';
    track.setAttribute('aria-hidden', 'true');
    bar.className = 'bar-fill';
    bar.style.width = `${duration / 4 * 100}%`;
    value.textContent = `${duration} hr`;
    track.append(bar);
    row.append(day, track, value);
    return row;
  }));
  total.textContent = `${hours.reduce((sum, duration) => sum + duration, 0)} hours total`;
}

week.addEventListener('change', renderMetrics);
renderMetrics();

const gateway = document.getElementById('gateway');
const gatewayToggle = document.getElementById('gateway-toggle');
const networkStatus = document.getElementById('network-status');

gatewayToggle.addEventListener('click', () => {
  const online = gateway.dataset.online !== 'true';
  gateway.dataset.online = String(online);
  gatewayToggle.setAttribute('aria-pressed', String(online));
  networkStatus.textContent = online
    ? 'Gateway online. DNS server is reachable.'
    : 'Gateway offline. The workstation can’t reach the DNS server.';
});
