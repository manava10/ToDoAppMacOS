const LISTS = [
  { id: 'today', label: 'Today', icon: '☀️' },
  { id: 'work', label: 'Work', icon: '💼' },
  { id: 'personal', label: 'Personal', icon: '🏠' },
  { id: 'ideas', label: 'Ideas', icon: '💡' },
];
const PRIORITY_COLORS = { high: '#FF453A', medium: '#FF9F0A', low: '#32D74B' };
const DEFAULT_TODOS = {
  today: [
    { id: 1, text: 'Review pull requests', done: false, priority: 'high' },
    { id: 2, text: 'Team standup at 10am', done: true, priority: 'medium' },
    { id: 3, text: 'Grab coffee ☕', done: false, priority: 'low' },
  ],
  work: [
    { id: 4, text: 'Finish Q2 report', done: false, priority: 'high' },
    { id: 5, text: 'Update project roadmap', done: false, priority: 'medium' },
  ],
  personal: [
    { id: 6, text: 'Call mom', done: false, priority: 'high' },
    { id: 7, text: 'Gym session', done: true, priority: 'medium' },
  ],
  ideas: [{ id: 8, text: 'Build a note-taking app', done: false, priority: 'low' }],
};

let todos = JSON.parse(JSON.stringify(DEFAULT_TODOS));
let activeList = 'today';
let activePriority = 'medium';
let editingId = null;

// Load persisted todos from disk (via Electron IPC)
(async () => {
  if (window.electronAPI) {
    const saved = await window.electronAPI.loadTodos();
    if (saved) todos = saved;
  }
  render();
})();

function persist() {
  if (window.electronAPI) window.electronAPI.saveTodos(todos);
}

function render() {
  const search = document.getElementById('search').value.toLowerCase();
  const current = (todos[activeList] || []).filter(t => t.text.toLowerCase().includes(search));
  const done = current.filter(t => t.done).length;
  const total = current.length;

  // Sidebar
  const sideEl = document.getElementById('sidebar-lists');
  sideEl.innerHTML = LISTS.map(l => {
    const pending = (todos[l.id] || []).filter(t => !t.done).length;
    return `<button class="list-item${l.id === activeList ? ' active' : ''}" onclick="setList('${l.id}')">
      <span>${l.icon}</span>
      <span class="label">${l.label}</span>
      ${pending > 0 ? `<span class="badge">${pending}</span>` : ''}
    </button>`;
  }).join('');

  // Header
  const li = LISTS.find(l => l.id === activeList);
  document.getElementById('list-title').textContent = `${li.icon} ${li.label}`;
  document.getElementById('subhead').textContent = total > 0 ? `${done} of ${total} completed` : '';
  const clearBtn = document.getElementById('clear-btn');
  clearBtn.style.display = done > 0 ? '' : 'none';

  // Progress
  const track = document.getElementById('progress-track');
  const fill = document.getElementById('progress-fill');
  track.style.display = total > 0 ? '' : 'none';
  fill.style.width = total > 0 ? `${(done / total) * 100}%` : '0%';

  // Priority picker
  const pg = document.getElementById('priority-group');
  pg.innerHTML = ['high', 'medium', 'low'].map(p =>
    `<button class="pdot${activePriority === p ? ' active' : ''}" style="background:${PRIORITY_COLORS[p]}" title="${p}" onclick="setPriority('${p}')"></button>`
  ).join('');

  // Todo list
  const ul = document.getElementById('todo-list');
  if (current.length === 0) {
    ul.innerHTML = `<li class="empty">${search ? 'No matching tasks' : 'All clear! Add a task above.'}</li>`;
    return;
  }
  ul.innerHTML = current.map(t => `
    <li class="todo-item${t.done ? ' done' : ''}">
      <button class="checkbox" style="border-color:${PRIORITY_COLORS[t.priority]};background:${t.done ? PRIORITY_COLORS[t.priority] : 'transparent'}" onclick="toggleTodo(${t.id})">
        ${t.done ? '✓' : ''}
      </button>
      ${editingId === t.id
        ? `<input class="edit-input" id="edit-${t.id}" value="${escHtml(t.text)}" onkeydown="editKey(event,${t.id})" onblur="saveEdit(${t.id})" />`
        : `<span class="todo-text" ondblclick="startEdit(${t.id})" title="Double-click to edit">${escHtml(t.text)}</span>`
      }
      <div class="actions">
        <button class="action-btn" onclick="startEdit(${t.id})" title="Edit">✎</button>
        <button class="action-btn del" onclick="deleteTodo(${t.id})" title="Delete">✕</button>
      </div>
    </li>
  `).join('');

  if (editingId !== null) {
    const el = document.getElementById(`edit-${editingId}`);
    if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
  }
}

function escHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function setList(id) { activeList = id; editingId = null; render(); }
function setPriority(p) { activePriority = p; render(); }

function addTodo() {
  const input = document.getElementById('add-input');
  const text = input.value.trim();
  if (!text) return;
  todos[activeList] = [{ id: Date.now(), text, done: false, priority: activePriority }, ...(todos[activeList] || [])];
  input.value = '';
  persist();
  render();
}

function toggleTodo(id) {
  todos[activeList] = todos[activeList].map(t => t.id === id ? { ...t, done: !t.done } : t);
  persist();
  render();
}

function deleteTodo(id) {
  todos[activeList] = todos[activeList].filter(t => t.id !== id);
  persist();
  render();
}

function startEdit(id) {
  editingId = id;
  render();
}

function editKey(e, id) {
  if (e.key === 'Enter') saveEdit(id);
  if (e.key === 'Escape') { editingId = null; render(); }
}

function saveEdit(id) {
  if (editingId !== id) return;
  const el = document.getElementById(`edit-${id}`);
  if (!el) return;
  const text = el.value.trim();
  if (text) todos[activeList] = todos[activeList].map(t => t.id === id ? { ...t, text } : t);
  editingId = null;
  persist();
  render();
}

function clearCompleted() {
  todos[activeList] = todos[activeList].filter(t => !t.done);
  persist();
  render();
}
