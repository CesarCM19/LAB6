/**
 * ui.js
 * Responsabilidad: Renderizado y manipulación del DOM.
 * Construye elementos con createElement (no innerHTML masivo),
 * actualiza el contador y maneja los estados visuales.
 * No contiene lógica de negocio ni accede a localStorage.
 */

/* ─── Referencias al DOM ────────────────────────────────────── */
const taskListEl     = document.getElementById('task-list');
const pendingCountEl = document.getElementById('pending-count');
const totalCountEl   = document.getElementById('total-count');
const doneCountEl    = document.getElementById('done-count');
const emptyStateEl   = document.getElementById('empty-state');
const errorMsgEl     = document.getElementById('error-msg');
const taskInputEl    = document.getElementById('task-input');

let errorTimeout = null;

/* ─── Renderizado de una tarea ──────────────────────────────── */

/**
 * Crea y retorna el elemento <li> para una tarea.
 * Usamos createElement para control preciso del DOM.
 *
 * @param {{ id: string, text: string, completed: boolean }} task
 * @returns {HTMLLIElement}
 */
export function createTaskElement(task) {
  // <li>
  const li = document.createElement('li');
  li.className = `task-item${task.completed ? ' completed' : ''}`;
  li.dataset.taskId = task.id;

  // <input type="checkbox">
  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.className = 'task-checkbox';
  checkbox.checked = task.completed;
  checkbox.dataset.action = 'toggle';
  checkbox.setAttribute('aria-label', `Marcar tarea: ${task.text}`);

  // <span> texto
  const textSpan = document.createElement('span');
  textSpan.className = 'task-text';
  textSpan.textContent = task.text;

  // <button> eliminar
  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'delete-btn';
  deleteBtn.dataset.action = 'delete';
  deleteBtn.setAttribute('aria-label', `Eliminar tarea: ${task.text}`);
  deleteBtn.appendChild(buildDeleteIcon());

  li.appendChild(checkbox);
  li.appendChild(textSpan);
  li.appendChild(deleteBtn);

  return li;
}

/**
 * Construye el SVG del ícono de papelera.
 * @returns {SVGElement}
 */
function buildDeleteIcon() {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('width', '16');
  svg.setAttribute('height', '16');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('aria-hidden', 'true');

  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', 'M3 4h10M6 4V2.5a.5.5 0 0 1 .5-.5h3a.5.5 0 0 1 .5.5V4M13 4l-.75 8.25A1 1 0 0 1 11.25 13h-6.5a1 1 0 0 1-.995-.75L3 4M6.5 7v3.5M9.5 7v3.5');
  path.setAttribute('stroke', 'currentColor');
  path.setAttribute('stroke-width', '1.5');
  path.setAttribute('stroke-linecap', 'round');
  path.setAttribute('stroke-linejoin', 'round');

  svg.appendChild(path);
  return svg;
}

/* ─── Renderizado de la lista completa ──────────────────────── */

/**
 * Renderiza todas las tareas en el DOM desde cero.
 * Limpia la lista antes de volver a construirla.
 *
 * @param {Array<{id: string, text: string, completed: boolean}>} tasks
 */
export function renderTaskList(tasks) {
  // Vaciamos el contenedor de forma segura
  while (taskListEl.firstChild) {
    taskListEl.removeChild(taskListEl.firstChild);
  }

  const fragment = document.createDocumentFragment();

  tasks.forEach((task) => {
    fragment.appendChild(createTaskElement(task));
  });

  taskListEl.appendChild(fragment);

  toggleEmptyState(tasks.length === 0);
}

/* ─── Actualizaciones quirúrgicas del DOM ───────────────────── */

/**
 * Agrega un elemento de tarea al final de la lista sin re-renderizar todo.
 * @param {{ id: string, text: string, completed: boolean }} task
 */
export function appendTaskElement(task) {
  taskListEl.appendChild(createTaskElement(task));
  toggleEmptyState(false);
}

/**
 * Actualiza el estado visual de una tarea existente (toggle).
 * @param {string} taskId
 * @param {boolean} completed
 */
export function updateTaskElement(taskId, completed) {
  const li = taskListEl.querySelector(`[data-task-id="${taskId}"]`);
  if (!li) return;

  const checkbox = li.querySelector('.task-checkbox');

  li.classList.toggle('completed', completed);
  checkbox.checked = completed;
}

/**
 * Elimina el elemento de una tarea del DOM.
 * @param {string} taskId
 * @param {number} pendingCount - Para saber si mostrar empty state.
 * @param {number} totalCount
 */
export function removeTaskElement(taskId, totalCount) {
  const li = taskListEl.querySelector(`[data-task-id="${taskId}"]`);
  if (!li) return;

  // Micro-animación de salida
  li.style.transition = 'opacity 180ms ease, transform 180ms ease';
  li.style.opacity = '0';
  li.style.transform = 'translateX(12px)';

  setTimeout(() => {
    if (li.parentNode) li.parentNode.removeChild(li);
    toggleEmptyState(totalCount === 0);
  }, 180);
}

/* ─── Contadores ────────────────────────────────────────────── */

/**
 * Actualiza las 3 tarjetas de estadísticas: pendientes, total y completadas.
 * @param {number} pending
 * @param {number} total
 */
export function updatePendingCount(pending, total) {
  const done = total - pending;

  _animateCounter(pendingCountEl, pending);
  _animateCounter(totalCountEl, total);
  _animateCounter(doneCountEl, done);
}

/**
 * Aplica la animación "bump" a un elemento de contador y actualiza su texto.
 * @param {HTMLElement} el
 * @param {number} value
 */
function _animateCounter(el, value) {
  el.textContent = value;
  el.classList.remove('bump');
  void el.offsetWidth; // reflow para reiniciar animación
  el.classList.add('bump');
  setTimeout(() => el.classList.remove('bump'), 300);
}

/* ─── Empty State ───────────────────────────────────────────── */

/**
 * Muestra u oculta el estado vacío.
 * @param {boolean} isEmpty
 */
function toggleEmptyState(isEmpty) {
  emptyStateEl.classList.toggle('visible', isEmpty);
}

/* ─── Mensajes de error ─────────────────────────────────────── */

/**
 * Muestra un mensaje de error temporalmente.
 * @param {string} message
 * @param {number} [duration=2500] Milisegundos antes de ocultarlo.
 */
export function showError(message, duration = 2500) {
  if (errorTimeout) clearTimeout(errorTimeout);

  errorMsgEl.textContent = message;
  errorMsgEl.classList.add('visible');

  taskInputEl.classList.add('shake');
  setTimeout(() => taskInputEl.classList.remove('shake'), 350);

  errorTimeout = setTimeout(() => {
    errorMsgEl.classList.remove('visible');
    errorMsgEl.textContent = '';
  }, duration);
}

/**
 * Oculta el mensaje de error inmediatamente.
 */
export function clearError() {
  if (errorTimeout) clearTimeout(errorTimeout);
  errorMsgEl.classList.remove('visible');
  errorMsgEl.textContent = '';
}

/*  Input helpers  */

/** Retorna el valor actual del input de texto. */
export function getInputValue() {
  return taskInputEl.value;
}

/** Limpia el input. */
export function clearInput() {
  taskInputEl.value = '';
  taskInputEl.focus();
}