import {state, isProjectList, addProject, changeStatus, removeProject, getVisibleProjects} from './state.js';
import {render, currentTheme} from './render.js';
import {readStorage, writeStorage} from './storage.js';

const $ = selector => document.querySelector(selector);
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

const warn = text => { $('#warning').textContent = text; };

// Пока список не загружен, сохраняем только тему (projects: null).
function save() {
  const projects = state.phase === 'success' ? state.projects : null;
  if (!writeStorage(projects, state.theme)) {
    warn('Не удалось сохранить: изменения останутся только до закрытия страницы.');
  }
}

async function loadProjects() {
  state.phase = 'loading';
  const saved = readStorage();
  state.theme = saved.theme ?? state.theme;
  if (saved.problem === 'corrupt') warn('Сохранённые данные повреждены. Загружен исходный список.');
  if (saved.problem === 'unavailable') warn('Хранилище недоступно: изменения не сохранятся.');
  render();
  if (saved.projects) {
    state.projects = saved.projects;
    state.phase = 'success';
    render();
    return;
  }
  try {
    await delay(400); // искусственная задержка, чтобы увидеть Loading
    const response = await fetch('./data/projects.json', {cache: 'no-store'});
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    if (!isProjectList(data)) throw new Error('Неверная структура JSON');
    state.projects = data;
    state.phase = 'success';
    if (saved.problem === 'corrupt') save(); // заменяем повреждённую запись
  } catch (error) {
    console.warn('Загрузка не удалась:', error.message);
    state.phase = 'error';
  }
  render();
}

function resetFilters() {
  state.query = '';
  state.filter = 'all';
}

function showErrors(errors) {
  for (const name of ['title', 'description']) {
    const field = $('#form').elements.namedItem(name);
    field.setAttribute('aria-invalid', String(Boolean(errors[name])));
    $(`#${name}-error`).textContent = errors[name] ?? '';
  }
}

function bindDialog() {
  const dialog = $('#dialog');
  const form = $('#form');

  $('#add').addEventListener('click', () => {
    form.reset();
    showErrors({});
    dialog.showModal();
  });
  $('#cancel').addEventListener('click', () => dialog.close());
  // close срабатывает и после Escape, и после «Отмена», и после создания
  dialog.addEventListener('close', () => $('#add').focus());

  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(form);
    const {errors, valid} = addProject(data.get('title'), data.get('description'));
    showErrors(errors);
    if (!valid) {
      form.elements.namedItem(Object.keys(errors)[0]).focus();
      return;
    }
    save();
    form.reset();
    resetFilters();
    render();
    dialog.close();
  });
}

// Карточки перерисовываются заново, поэтому фокус восстанавливаем по id.
function focusCard(id, selector, fallbackIndex) {
  const cards = [...$('#projects').children];
  const card = cards.find(item => item.dataset.id === id)
    ?? cards[Math.min(fallbackIndex, cards.length - 1)];
  (card?.querySelector(selector) ?? $('#add')).focus();
}

// Делегирование: по одному обработчику на весь список.
function bindList() {
  const list = $('#projects');

  list.addEventListener('change', event => {
    const select = event.target.closest('select[data-action="status"]');
    if (!select) return;
    const {id} = select.closest('article').dataset;
    const index = getVisibleProjects().findIndex(p => p.id === id);
    changeStatus(id, select.value);
    save();
    render();
    focusCard(id, 'select', index);
  });

  list.addEventListener('click', event => {
    const button = event.target.closest('button[data-action="delete"]');
    if (!button || !list.contains(button)) return;
    const {id} = button.closest('article').dataset;
    const project = state.projects.find(p => p.id === id);
    if (!window.confirm(`Удалить проект «${project.title}»?`)) return;
    const index = getVisibleProjects().findIndex(p => p.id === id);
    removeProject(id);
    save();
    render();
    focusCard(id, 'button', index);
  });
}

function bindEvents() {
  bindDialog();
  bindList();
  $('#theme').addEventListener('click', () => {
    state.theme = currentTheme() === 'dark' ? 'light' : 'dark';
    render();
    save();
  });
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', render);
  $('#query').addEventListener('input', event => {
    state.query = event.target.value;
    render();
  });
  $('#filter').addEventListener('change', event => {
    state.filter = event.target.value;
    render();
  });
  $('#sort').addEventListener('change', event => {
    state.sort = event.target.value;
    render();
  });
  $('#reset').addEventListener('click', () => {
    resetFilters();
    render();
    $('#query').focus();
  });
  $('#retry').addEventListener('click', async () => {
    await loadProjects();
    if (state.phase === 'success') $('#add').focus();
  });
}

bindEvents();
loadProjects();
