export const STATUSES = ['new', 'in_progress', 'done'];

// Единственный источник истины. DOM — только отображение этих данных.
export const state = {projects: [], query: '', filter: 'all', sort: 'default', theme: null, phase: 'loading'};

export function isProject(item) {
  if (!item || typeof item !== 'object') return false;
  const {id, title, description, status, progress} = item;
  if (typeof id !== 'string' || !id) return false;
  if (typeof title !== 'string' || typeof description !== 'string') return false;
  if (!STATUSES.includes(status) || !Number.isInteger(progress)) return false;
  if (status === 'new') return progress === 0;
  if (status === 'done') return progress === 100;
  return progress >= 1 && progress <= 99;
}

export function isProjectList(list) {
  return Array.isArray(list)
    && list.every(isProject)
    && new Set(list.map(p => p.id)).size === list.length;
}

const normalize = text => text.trim().toLocaleLowerCase('ru');

const byTitle = (a, b) => a.title.localeCompare(b.title, 'ru');
const comparators = {
  title_asc: byTitle,
  title_desc: (a, b) => byTitle(b, a),
  progress_asc: (a, b) => a.progress - b.progress || byTitle(a, b),
  progress_desc: (a, b) => b.progress - a.progress || byTitle(a, b)
};

// Поиск, фильтр и сортировка действуют совместно; исходный массив не меняется.
export function getVisibleProjects() {
  const query = normalize(state.query);
  const found = state.projects.filter(p =>
    (state.filter === 'all' || p.status === state.filter)
    && (normalize(p.title).includes(query) || normalize(p.description).includes(query)));
  // filter() вернул копию, поэтому sort() не меняет state.projects
  const compare = comparators[state.sort];
  return compare ? found.sort(compare) : found;
}

// Производные данные не хранятся, а вычисляются по всем проектам.
export function getStats() {
  return {
    total: state.projects.length,
    working: state.projects.filter(p => p.status === 'in_progress').length,
    done: state.projects.filter(p => p.status === 'done').length
  };
}

// Бизнес-правила формы проверяются после trim().
export function validateProject(title, description) {
  const values = {title: title.trim(), description: description.trim()};
  const errors = {};
  if (values.title.length < 3 || values.title.length > 80) errors.title = 'Название: от 3 до 80 символов.';
  if (values.description.length < 5 || values.description.length > 240) errors.description = 'Описание: от 5 до 240 символов.';
  return {values, errors, valid: Object.keys(errors).length === 0};
}

export function addProject(title, description) {
  const result = validateProject(title, description);
  if (result.valid) {
    state.projects.push({id: crypto.randomUUID(), ...result.values, status: 'new', progress: 0});
  }
  return result;
}

export function changeStatus(id, status) {
  const project = state.projects.find(p => p.id === id);
  if (!project || !STATUSES.includes(status)) return;
  project.status = status;
  if (status === 'new') project.progress = 0;
  else if (status === 'done') project.progress = 100;
  else if (project.progress < 1 || project.progress > 99) project.progress = 50;
}

export function removeProject(id) {
  state.projects = state.projects.filter(p => p.id !== id);
}
