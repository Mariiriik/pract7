import {state, isProjectList, addProject} from './state.js';
import {render} from './render.js';

const $ = selector => document.querySelector(selector);
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

async function loadProjects() {
  state.phase = 'loading';
  render();
  try {
    await delay(400); // искусственная задержка, чтобы увидеть Loading
    const response = await fetch('./data/projects.json', {cache: 'no-store'});
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    if (!isProjectList(data)) throw new Error('Неверная структура JSON');
    state.projects = data;
    state.phase = 'success';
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
    form.reset();
    resetFilters();
    render();
    dialog.close();
  });
}

function bindEvents() {
  bindDialog();
  $('#query').addEventListener('input', event => {
    state.query = event.target.value;
    render();
  });
  $('#filter').addEventListener('change', event => {
    state.filter = event.target.value;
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
