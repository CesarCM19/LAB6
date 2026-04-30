/**
 * main.js
 * Responsabilidad: Punto de entrada de la aplicación.
 * Orquesta los módulos tasks.js y ui.js, y registra los
 * event listeners (con event delegation en la lista).
 */

import { initTasks, addTask, toggleTask, deleteTask, getPendingCount, getTotalCount } from './tasks.js';
import {
  renderTaskList,
  appendTaskElement,
  updateTaskElement,
  removeTaskElement,
  updatePendingCount,
  showError,
  clearError,
  getInputValue,
  clearInput,
} from './ui.js';

/*  Inicialización  */

function init() {
  const savedTasks = initTasks();
  renderTaskList(savedTasks);
  updatePendingCount(getPendingCount(), getTotalCount());
  registerEventListeners();
}

/*  Registro de eventos  */

function registerEventListeners() {
  const addBtn     = document.getElementById('add-btn');
  const taskInput  = document.getElementById('task-input');
  const taskList   = document.getElementById('task-list');

  //  Agregar tarea vía botón 
  addBtn.addEventListener('click', handleAddTask);

  //  Agregar tarea vía tecla Enter 
  taskInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') handleAddTask();
  });

  //  Limpiar error al escribir 
  taskInput.addEventListener('input', clearError);

  /**
   * EVENT DELEGATION: un único listener en el contenedor <ul>.
   *
   * ¿Por qué event delegation?
   * 
   * Sin delegation: cada vez que se crea una tarea se registrarían
   * N listeners (uno por checkbox, uno por botón eliminar). Con 50 tareas
   * tendríamos 100+ listeners activos simultáneamente, consumiendo memoria
   * y añadiendo overhead al GC (Garbage Collector).
   *
   * Con delegation: un solo listener en el <ul> padre "escucha" todos los
   * clicks de sus hijos gracias al bubbling del DOM. Usamos event.target
   * para saber qué elemento originó el click y dataset.action para
   * identificar la acción, sin importar cuántas tareas haya en la lista.
   *
   * Esto también significa que las tareas añadidas dinámicamente
   * funcionan sin registrar nuevos listeners.
   *
   * Además, usamos closest() para asegurar que el click se origina
   * exactamente en el checkbox o en el botón de eliminar (o sus hijos
   * como el SVG), no en cualquier parte del <li>.
   */
  taskList.addEventListener('click', handleListClick);
}

/*  Manejadores de eventos  */

/**
 * Maneja el intento de agregar una nueva tarea.
 */
function handleAddTask() {
  const rawText = getInputValue();
  const result  = addTask(rawText);

  if (!result.success) {
    showError(result.error);
    return;
  }

  appendTaskElement(result.task);
  updatePendingCount(getPendingCount(), getTotalCount());
  clearInput();
}

/**
 * Manejador de clicks delegado en el contenedor de la lista.
 * Determina la acción según el atributo data-action del elemento
 * con el que interactúa el usuario.
 *
 * @param {MouseEvent} event
 */
function handleListClick(event) {
  // Buscamos el elemento interactivo más cercano con data-action.
  // closest() sube en el árbol del DOM, lo que cubre el caso de
  // hacer click en el SVG/path dentro del botón de eliminar.
  const actionTarget = event.target.closest('[data-action]');

  // Si el click no fue en un elemento con acción, ignoramos.
  if (!actionTarget) return;

  // Subimos al <li> para obtener el ID de la tarea.
  const taskItem = actionTarget.closest('[data-task-id]');
  if (!taskItem) return;

  const taskId = taskItem.dataset.taskId;
  const action = actionTarget.dataset.action;

  switch (action) {
    case 'toggle':
      handleToggleTask(taskId);
      break;

    case 'delete':
      handleDeleteTask(taskId);
      break;

    default:
      console.warn(`[main] Acción desconocida: "${action}"`);
  }
}

/**
 * Alterna el estado de una tarea y actualiza la UI.
 * @param {string} taskId
 */
function handleToggleTask(taskId) {
  const result = toggleTask(taskId);
  if (!result.success) return;

  updateTaskElement(taskId, result.task.completed);
  updatePendingCount(getPendingCount(), getTotalCount());
}

/**
 * Elimina una tarea y actualiza la UI.
 * @param {string} taskId
 */
function handleDeleteTask(taskId) {
  // Necesitamos el total DESPUÉS de eliminar para el empty state.
  const result = deleteTask(taskId);
  if (!result.success) return;

  const { length: totalAfter } = /* tasks después de eliminar */ (() => {
    // Contamos los <li> restantes en el DOM (sin el que vamos a eliminar)
    const allItems = document.querySelectorAll('[data-task-id]');
    return { length: allItems.length - 1 };
  })();

  removeTaskElement(taskId, totalAfter);
  updatePendingCount(getPendingCount(), getTotalCount());
}

/* Arranque */
init();