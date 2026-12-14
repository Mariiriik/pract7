import {state, getVisibleProjects, getStats} from './state.js';

const $ = selector => document.querySelector(selector);
const list = $('#projects');
const template = $('#project-template');

function createCard(project) {
  const card = template.content.firstElementChild.cloneNode(true);
  card.dataset.id = project.id;
  card.querySelector('h2').textContent = project.title;
  card.querySelector('p').textContent = project.description;
  card.querySelector('select').value = project.status;
  const bar = card.querySelector('progress');
  bar.value = project.progress;
  bar.setAttribute('aria-label', `Прогресс проекта «${project.title}»`);
  card.querySelector('.percent').textContent = `Прогресс: ${project.progress}%`;
  card.querySelector('button').setAttribute('aria-label', `Удалить проект «${project.title}»`);
  return card;
}

const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

export function currentTheme() {
  return state.theme ?? (darkQuery.matches ? 'dark' : 'light');
}

function renderTheme() {
  const theme = currentTheme();
  document.documentElement.dataset.theme = theme;
  $('#theme').setAttribute('aria-pressed', String(theme === 'dark'));
}

export function render() {
  renderTheme();
  const ready = state.phase === 'success';
  const stats = getStats();
  for (const key of ['total', 'working', 'done']) {
    $(`#${key}`).textContent = ready ? stats[key] : '—';
  }

  const visible = ready ? getVisibleProjects() : [];
  list.replaceChildren(...visible.map(createCard));
  $('#query').value = state.query;
  $('#filter').value = state.filter;
  $('#sort').value = state.sort;
  list.setAttribute('aria-busy', String(state.phase === 'loading'));

  let message = '';
  if (state.phase === 'loading') message = 'Загрузка проектов…';
  else if (ready && state.projects.length === 0) message = 'Проектов пока нет. Добавьте первый.';
  else if (ready && visible.length === 0) message = 'Ничего не найдено: измените поиск или фильтр.';
  $('#message').textContent = message;

  $('#error').textContent = state.phase === 'error' ? 'Не удалось загрузить проекты.' : '';
  $('#retry').hidden = state.phase !== 'error';
  $('#reset').hidden = !(ready && state.projects.length > 0 && visible.length === 0);
  for (const id of ['#query', '#filter', '#sort', '#add']) $(id).disabled = !ready;
}
