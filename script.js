
// RECUPERAR TAREFAS SALVAS NO NAVEGADOR

let tasks = JSON.parse(localStorage.getItem("organizaTasks")) || [];

let currentFilter = "all";

const form = document.getElementById("taskForm");
const taskList = document.getElementById("taskList");
const search = document.getElementById("search");

// SALVAR DADOS

function saveTasks() {
    localStorage.setItem("organizaTasks", JSON.stringify(tasks));
}

// ATUALIZAR CONTADORES

function updateStats() {

    const total = tasks.length;

    const completed = tasks.filter(task => task.completed).length;

    const pending = total - completed;

    document.getElementById("total").textContent = total;

    document.getElementById("pending").textContent = pending;

    document.getElementById("completed").textContent = completed;
}

// ADICIONAR TAREFA

form.addEventListener("submit", function(event) {

    event.preventDefault();

    const title = document.getElementById("title").value.trim();

    const description = document.getElementById("description").value.trim();

    const date = document.getElementById("date").value;

    const priority = document.getElementById("priority").value;

    if (!title) return;

    const task = {
        id: Date.now() + Math.random(),
        title,
        description,
        date,
        priority,
        completed: false
    };

    tasks.push(task);

    saveTasks();

    renderTasks();

    form.reset();

    document.getElementById("priority").value = "medium";

});

// EXCLUIR TAREFA

function deleteTask(id) {

    if (!confirm("Deseja realmente excluir esta tarefa?")) {
        return;
    }

    tasks = tasks.filter(task => task.id !== id);

    saveTasks();

    renderTasks();
}

// CONCLUIR OU REABRIR TAREFA

function toggleTask(id) {

    tasks = tasks.map(task => {

        if (task.id === id) {
            task.completed = !task.completed;
        }

        return task;

    });

    saveTasks();

    renderTasks();
}

// FORMATAR DATA

function formatDate(date) {

    if (!date) return "Sem prazo definido";

    const [year, month, day] = date.split("-");

    return `${day}/${month}/${year}`;
}

// EXIBIR TAREFAS

function renderTasks() {

    updateStats();

    const searchValue = search.value.toLowerCase();

    let filteredTasks = tasks.filter(task => {

        const matchesSearch =
            task.title.toLowerCase().includes(searchValue) ||
            task.description.toLowerCase().includes(searchValue);

        const matchesFilter =
            currentFilter === "all" ||
            (currentFilter === "pending" && !task.completed) ||
            (currentFilter === "completed" && task.completed);

        return matchesSearch && matchesFilter;

    });

    taskList.innerHTML = "";

    if (filteredTasks.length === 0) {

        const empty = document.createElement("div");
        empty.className = "empty";

        const heading = document.createElement("h4");
        heading.textContent = "Nenhuma tarefa encontrada";

        const paragraph = document.createElement("p");
        paragraph.textContent = "Adicione uma nova tarefa para começar.";

        empty.append(heading, paragraph);
        taskList.appendChild(empty);

        return;
    }

    filteredTasks.forEach(task => {

        const priorityNames = {
            low: "Baixa prioridade",
            medium: "Média prioridade",
            high: "Alta prioridade"
        };

        const taskElement = document.createElement("div");

        taskElement.className = `task ${task.completed ? "completed" : ""}`;

        // CHECKBOX

        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";

        checkbox.className = "task-check";

        checkbox.checked = task.completed;

        checkbox.setAttribute("aria-label", "Concluir tarefa");

        checkbox.addEventListener("change", () => toggleTask(task.id));

        // INFORMAÇÕES DA TAREFA

        const info = document.createElement("div");

        info.className = "task-info";

        const title = document.createElement("h4");

        title.textContent = task.title;

        const description = document.createElement("p");

        description.textContent = task.description;

        const meta = document.createElement("div");

        meta.className = "task-meta";

        const priority = document.createElement("span");

        priority.className = `tag priority-${task.priority}`;

        priority.textContent = priorityNames[task.priority];

        const date = document.createElement("span");

        date.className = "date-tag";

        date.textContent = "Prazo: " + formatDate(task.date);

        meta.append(priority, date);

        info.append(title, description, meta);

        // BOTÃO EXCLUIR

        const actions = document.createElement("div");

        actions.className = "task-actions";

        const deleteButton = document.createElement("button");

        deleteButton.className = "action-btn delete-btn";

        deleteButton.textContent = "X";

        deleteButton.title = "Excluir tarefa";

        deleteButton.setAttribute("aria-label", "Excluir tarefa");

        deleteButton.addEventListener("click", () => deleteTask(task.id));

        actions.append(deleteButton);

        // ADICIONAR ELEMENTOS À TAREFA

        taskElement.append(checkbox, info, actions);

        taskList.appendChild(taskElement);

    });

}

// FILTROS DE TAREFAS

document.querySelectorAll(".filter").forEach(button => {

    button.addEventListener("click", function() {

        document.querySelectorAll(".filter").forEach(btn => {

            btn.classList.remove("active");

        });

        this.classList.add("active");

        currentFilter = this.dataset.filter;

        renderTasks();

    });

});

// PESQUISAR TAREFAS

search.addEventListener("input", renderTasks);

// INICIALIZAR SISTEMA

renderTasks();
