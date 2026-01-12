import './style.css';

const app = document.getElementById('app');

function uid() {
	return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

//tareas del todo pa guardar en localstorage
let tasks = JSON.parse(localStorage.getItem('tasks') || '[]');

function save() {
	localStorage.setItem('tasks', JSON.stringify(tasks));
	render();
}

function createTask(title, description) {
	if (!title.trim()) return;
	tasks.unshift({ id: uid(), title: title.trim(), description: description.trim(), done: false, createdAt: Date.now() });
	save();
}

function updateTask(id, patch) {
	tasks = tasks.map(t => (t.id === id ? { ...t, ...patch } : t));
	save();
}

function deleteTask(id) {
	tasks = tasks.filter(t => t.id !== id);
	save();
}

//tashar realizadas
function toggleDone(id) {
	const t = tasks.find(x => x.id === id);
	if (!t) return;
	updateTask(id, { done: !t.done });
}

function createAppShell() {
	const container = document.createElement('div');
	container.className = 'todo-app';

	container.innerHTML = `
		<header class="header">
			<h1>Lista de mis tareas</h1>
		</header>
		<section class="create">
			<form id="task-form">
				<input id="title" placeholder="Titulo de la tarea" required />
				<textarea id="description" placeholder="Descripcion de la tarea a hacer"></textarea>
				<div class="actions">
					<button type="submit" class="btn primary">Añadir tarea</button>
					<button type="button" id="clear" class="btn">Limpiar</button>
				</div>
			</form>
		</section>
		<section id="list" class="list"></section>
	`;

	return container;
}

function renderTask(t) {
	const el = document.createElement('article');
	el.className = 'task' + (t.done ? ' done' : '');
	el.dataset.id = t.id;

	el.innerHTML = `
		<div class="meta">
			<h3 class="title">${escapeHtml(t.title)}</h3>
			<p class="desc">${escapeHtml(t.description)}</p>
		</div>
		<div class="controls">
			<button class="btn toggle">${t.done ? 'Desmarcar' : 'Marcar como terminada'}</button>
			<button class="btn edit">Editar</button>
			<button class="btn danger delete">Eliminar</button>
		</div>
	`;

	return el;
}

function escapeHtml(s = '') {
	return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

//leer
function render() {
	app.innerHTML = '';
	const shell = createAppShell();
	app.appendChild(shell);

	const list = shell.querySelector('#list');

	if (tasks.length === 0) {
		list.innerHTML = '<p class="empty">No hay tareas. Añade una nueva tarea arriba.</p>';
	} else {
		tasks.forEach(t => list.appendChild(renderTask(t)));
	}

	
	const form = shell.querySelector('#task-form');
	const title = form.querySelector('#title');
	const description = form.querySelector('#description');

	form.addEventListener('submit', e => {
		e.preventDefault();
		createTask(title.value, description.value);
		form.reset();
		title.focus();
	});

	shell.querySelector('#clear').addEventListener('click', () => form.reset());

	
	list.addEventListener('click', e => {
		const taskEl = e.target.closest('.task');
		if (!taskEl) return;
		const id = taskEl.dataset.id;

		if (e.target.matches('.toggle')) {
			toggleDone(id);
			return;
		}

		if (e.target.matches('.delete')) {
			if (confirm('¿Eliminar esta tarea?')) deleteTask(id);
			return;
		}

		if (e.target.matches('.edit')) {
			openEdit(taskEl, id);
			return;
		}
	});
}

function openEdit(taskEl, id) {
	const t = tasks.find(x => x.id === id);
	if (!t) return;

	taskEl.innerHTML = '';

	const form = document.createElement('form');
	form.className = 'edit-form';
	form.innerHTML = `
		<input name="title" value="${escapeHtml(t.title)}" required />
		<textarea name="description">${escapeHtml(t.description)}</textarea>
		<div class="actions">
			<button class="btn primary" type="submit">Guardar</button>
			<button class="btn" type="button" id="cancel">Cancelar</button>
		</div>
	`;

	form.addEventListener('submit', e => {
		e.preventDefault();
		const fd = new FormData(form);
		updateTask(id, { title: fd.get('title'), description: fd.get('description') });
	});

	form.querySelector('#cancel')?.addEventListener('click', () => render());

	taskEl.appendChild(form);
	form.querySelector('input[name="title"]').focus();
}

render();

