export const STATUSES = ['new', 'in_progress', 'done'];

// Единственный источник истины. DOM — только отображение этих данных.
export const state = {projects: [], query: '', filter: 'all', theme: null, phase: 'loading'};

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

// Поиск и фильтр действуют совместно; исходный массив не меняется.
export function getVisibleProjects() {
  const query = normalize(state.query);
  return state.projects.filter(p =>
    (state.filter === 'all' || p.status === state.filter)
    && (normalize(p.title).includes(query) || normalize(p.description).includes(query)));
}

// Производные данные не хранятся, а вычисляются по всем проектам.
export function getStats() {
  return {
    total: state.projects.length,
    working: state.projects.filter(p => p.status === 'in_progress').length,
    done: state.projects.filter(p => p.status === 'done').length
  };
}
