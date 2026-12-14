import {state, getVisibleProjects} from '../js/state.js';

const project = (id, title, progress) => ({id, title, description: 'тест', status: 'in_progress', progress});

function test(name, sort, expected) {
  state.projects = [project('1', 'Гамма', 40), project('2', 'Альфа', 70), project('3', 'Бета', 10)];
  state.sort = sort;
  const actual = getVisibleProjects().map(p => p.title).join(', ');
  const unchanged = state.projects.map(p => p.id).join('') === '123';
  const passed = actual === expected && unchanged;
  const item = document.createElement('li');
  item.textContent = `${passed ? 'PASS' : 'FAIL'} — ${name}: ${actual}`;
  document.querySelector('#results').append(item);
}

test('по названию А–Я', 'title_asc', 'Альфа, Бета, Гамма');
test('по прогрессу по убыванию', 'progress_desc', 'Альфа, Гамма, Бета');
