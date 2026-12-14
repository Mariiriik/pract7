import {isProjectList} from './state.js';

const KEY = 'project-hub:v1';

// projects === null — сохранённого списка нет; [] — пользователь удалил всё.
export function readStorage() {
  const empty = {projects: null, theme: null, problem: null};
  let raw;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return {...empty, problem: 'unavailable'};
  }
  if (raw === null) return empty;
  try {
    const {projects, theme} = JSON.parse(raw);
    const validTheme = theme === null || theme === 'light' || theme === 'dark';
    if (!validTheme || !(projects === null || isProjectList(projects))) throw new Error();
    return {projects, theme, problem: null};
  } catch {
    return {...empty, problem: 'corrupt'};
  }
}

export function writeStorage(projects, theme) {
  try {
    localStorage.setItem(KEY, JSON.stringify({projects, theme}));
    return true;
  } catch {
    return false;
  }
}
