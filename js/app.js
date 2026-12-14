import {state, isProjectList} from './state.js';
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

function bindEvents() {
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
