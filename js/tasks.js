/**
 * tasks.js
 * Responsabilidad: Lógica de negocio de las tareas.
 * Gestiona el arreglo en memoria (fuente de verdad) y delega
 * la persistencia a storage.js.
 * No conoce nada de DOM ni de UI.
 */

import { saveTasks, loadTasks } from './storage.js';

/** @type {Array<{id: string, text: string, completed: boolean}>} */
let tasks = [];

/**
 * Genera un ID único basado en timestamp + número aleatorio.
 * @returns {string}
 */
function generateId() {
  return `task_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * Inicializa el módulo cargando las tareas guardadas.
 * Debe llamarse una vez al arrancar la app.
 * @returns {Array} Las tareas cargadas.
 */
export function initTasks() {
  tasks = loadTasks();
  return tasks;
}

/**
 * Retorna una copia del arreglo de tareas (inmutabilidad controlada).
 * @returns {Array}
 */
export function getTasks() {
  return [...tasks];
}

/**
 * Crea y agrega una nueva tarea.
 * @param {string} rawText - Texto ingresado por el usuario.
 * @returns {{ success: boolean, task?: object, error?: string }}
 */
export function addTask(rawText) {
  const text = rawText.trim();

  if (!text) {
    return { success: false, error: 'La tarea no puede estar vacía.' };
  }

  if (text.length > 120) {
    return { success: false, error: 'La tarea no puede superar 120 caracteres.' };
  }

  const newTask = {
    id: generateId(),
    text,
    completed: false,
  };

  tasks.push(newTask);
  saveTasks(tasks);

  return { success: true, task: { ...newTask } };
}

/**
 * Alterna el estado de completado de una tarea.
 * @param {string} taskId
 * @returns {{ success: boolean, task?: object }}
 */
export function toggleTask(taskId) {
  const task = tasks.find((t) => t.id === taskId);

  if (!task) {
    console.warn(`[tasks] toggleTask: tarea con id "${taskId}" no encontrada.`);
    return { success: false };
  }

  task.completed = !task.completed;
  saveTasks(tasks);

  return { success: true, task: { ...task } };
}

/**
 * Elimina una tarea por su ID.
 * @param {string} taskId
 * @returns {{ success: boolean }}
 */
export function deleteTask(taskId) {
  const index = tasks.findIndex((t) => t.id === taskId);

  if (index === -1) {
    console.warn(`[tasks] deleteTask: tarea con id "${taskId}" no encontrada.`);
    return { success: false };
  }

  tasks.splice(index, 1);
  saveTasks(tasks);

  return { success: true };
}

/**
 * Retorna el conteo total de tareas.
 * @returns {number}
 */
export function getTotalCount() {
  return tasks.length;
}

/**
 * Retorna el conteo de tareas que no están completadas.
 * @returns {number}
 */
export function getPendingCount() {
  return tasks.filter((t) => !t.completed).length;
}