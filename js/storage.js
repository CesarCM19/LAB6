/**
 * storage.js
 * Responsabilidad: Persistencia de datos en localStorage.
 * No conoce nada de UI ni de lógica de negocio.
 */

const STORAGE_KEY = 'todo_tasks_v1';

/**
 * Guarda el arreglo completo de tareas en localStorage.
 * @param {Array<{id: string, text: string, completed: boolean}>} tasks
 */
export function saveTasks(tasks) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.error('[storage] Error al guardar tareas:', error);
  }
}

/**
 * Carga y retorna el arreglo de tareas desde localStorage.
 * Retorna un arreglo vacío si no hay datos o hay un error de parseo.
 * @returns {Array<{id: string, text: string, completed: boolean}>}
 */
export function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);

    // Validación básica: asegurarse de que sea un arreglo de objetos válidos
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (task) =>
        typeof task.id === 'string' &&
        typeof task.text === 'string' &&
        typeof task.completed === 'boolean'
    );
  } catch (error) {
    console.error('[storage] Error al cargar tareas:', error);
    return [];
  }
}

/**
 * Elimina todas las tareas del localStorage.
 */
export function clearTasks() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('[storage] Error al limpiar tareas:', error);
  }
}