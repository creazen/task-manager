import {
    useEffect,
    useMemo,
    useState,
} from "react";

import mockTasks from "../../data/mockTasks";

import {
    getTasks,
    createTask as createTaskAPI,
    updateTask as updateTaskAPI,
    deleteTask as deleteTaskAPI,
    updateTaskStatus as updateTaskStatusAPI,
} from "../../api/tasks";

import TaskDetails from "../../components/TaskDetails/TaskDetails";
import TaskModal from "../../components/TaskModal/TaskModal";

import "./Tasks.css";

function Tasks() {
    /* =========================
       State
    ========================= */

    const [tasks, setTasks] = useState(mockTasks);

    const [isModalOpen, setIsModalOpen] =
        useState(false);

    const [editingTask, setEditingTask] =
        useState(null);

    const [selectedTask, setSelectedTask] =
        useState(null);

    const [search, setSearch] = useState("");

    const [statusFilter, setStatusFilter] =
        useState("ALL");

    const [priorityFilter, setPriorityFilter] =
        useState("ALL");

    /* =========================
       Load Tasks
    ========================= */

    useEffect(() => {
        async function loadTasks() {
            try {
                const data = await getTasks();

                const apiTasks = data.results.map(
                    (task) => ({
                        ...task,
                        dueDate: task.due_date,
                    })
                );

                setTasks(apiTasks);

                console.log(
                    "Tasks loaded:",
                    apiTasks
                );
            } catch (error) {
                console.error(
                    "Failed to fetch tasks:",
                    error
                );
            }
        }

        loadTasks();
    }, []);

    /* =========================
       Derived Data
    ========================= */

    const filteredTasks = useMemo(() => {
        const searchValue =
            search.trim().toLowerCase();

        return tasks.filter((task) => {
            const title =
                task.title?.toLowerCase() || "";

            const description =
                task.description?.toLowerCase() || "";

            const category =
                task.category?.toLowerCase() || "";

            const matchesSearch =
                !searchValue ||
                title.includes(searchValue) ||
                description.includes(searchValue) ||
                category.includes(searchValue);

            const matchesStatus =
                statusFilter === "ALL" ||
                task.status === statusFilter;

            const matchesPriority =
                priorityFilter === "ALL" ||
                task.priority === priorityFilter;

            return (
                matchesSearch &&
                matchesStatus &&
                matchesPriority
            );
        });
    }, [
        tasks,
        search,
        statusFilter,
        priorityFilter,
    ]);

    /* =========================
       Modal
    ========================= */

    function openCreateModal() {
        setEditingTask(null);
        setIsModalOpen(true);
    }

    function openEditModal(task) {
        setSelectedTask(null);
        setEditingTask(task);
        setIsModalOpen(true);
    }

    function closeModal() {
        setIsModalOpen(false);
        setEditingTask(null);
    }

    /* =========================
       Create Task
    ========================= */

    async function createTask(newTask) {
        console.log(
            "New task received:",
            newTask
        );

        console.log(
            "Image received:",
            newTask.image
        );

        try {
            const taskData = {
                title: newTask.title,
                description: newTask.description,
                priority: newTask.priority,
                status: newTask.status,
                due_date: newTask.dueDate,
                image: newTask.image,
            };

            const createdTask =
                await createTaskAPI(taskData);

            const formattedTask = {
                ...createdTask,
                dueDate: createdTask.due_date,
            };

            setTasks((currentTasks) => [
                formattedTask,
                ...currentTasks,
            ]);

            console.log(
                "Task created:",
                formattedTask
            );
        } catch (error) {
            console.error(
                "Failed to create task:",
                error
            );

            alert("Failed to create task.");
        }
    }

    /* =========================
       Update Task
    ========================= */

    async function updateTask(updatedTask) {
        console.log(
            "Updating task:",
            updatedTask
        );

        try {
            const taskData = {
                title: updatedTask.title,
                description: updatedTask.description,
                priority: updatedTask.priority,
                status: updatedTask.status,
                due_date: updatedTask.dueDate,
                image: updatedTask.image,
            };

            const updatedTaskFromAPI =
                await updateTaskAPI(
                    updatedTask.id,
                    taskData
                );

            const formattedTask = {
                ...updatedTaskFromAPI,
                dueDate: updatedTaskFromAPI.due_date,
            };

            setTasks((currentTasks) =>
                currentTasks.map((task) =>
                    task.id === formattedTask.id
                        ? formattedTask
                        : task
                )
            );

            setSelectedTask(formattedTask);

            console.log(
                "Task updated:",
                formattedTask
            );
        } catch (error) {
            console.error(
                "Failed to update task:",
                error
            );

            alert("Failed to update task.");
        }
    }

    /* =========================
       Delete Task
    ========================= */

    async function deleteTask(taskId) {
        try {
            await deleteTaskAPI(taskId);

            setTasks((currentTasks) =>
                currentTasks.filter(
                    (task) => task.id !== taskId
                )
            );

            setSelectedTask(null);

            console.log("Task deleted:", taskId);
        } catch (error) {
            console.error(
                "Failed to delete task:",
                error
            );

            alert("Failed to delete task.");
        }
    }

    /* =========================
       Task Status
    ========================= */

    function startTask(taskId) {
        updateTaskStatus(
            taskId,
            "IN_PROGRESS"
        );
    }

    function completeTask(taskId) {
        updateTaskStatus(
            taskId,
            "COMPLETED"
        );
    }

    async function updateTaskStatus(taskId, status) {
        try {
            const response =
                await updateTaskStatusAPI(
                    taskId,
                    status
                );

            setTasks((currentTasks) =>
                currentTasks.map((task) =>
                    task.id === taskId
                        ? {
                              ...task,
                              status: response.status,
                          }
                        : task
                )
            );

            setSelectedTask((currentTask) =>
                currentTask?.id === taskId
                    ? {
                          ...currentTask,
                          status: response.status,
                      }
                    : currentTask
            );

            console.log(
                "Task status updated:",
                response
            );
        } catch (error) {
            console.error(
                "Failed to update task status:",
                error
            );

            alert("Failed to update task status.");
        }
    }

    /* =========================
       Render
    ========================= */

    return (
        <div className="tasks-page">
            <TasksHeader
                onCreate={openCreateModal}
            />

            <TasksToolbar
                search={search}
                onSearchChange={setSearch}
                statusFilter={statusFilter}
                onStatusChange={setStatusFilter}
                priorityFilter={priorityFilter}
                onPriorityChange={setPriorityFilter}
            />

            <div className="tasks-results">
                <span>
                    {filteredTasks.length}{" "}
                    {filteredTasks.length === 1
                        ? "task"
                        : "tasks"}
                </span>
            </div>

            <TasksGrid
                tasks={filteredTasks}
                onSelect={setSelectedTask}
            />

            <button
                type="button"
                className="floating-task-button"
                onClick={openCreateModal}
                aria-label="Create new task"
                title="Create new task"
            >
                +
            </button>

            <TaskModal
                isOpen={isModalOpen}
                onClose={closeModal}
                onCreate={createTask}
                onUpdate={updateTask}
                task={editingTask}
            />

            <TaskDetails
                task={selectedTask}
                onClose={() =>
                    setSelectedTask(null)
                }
                onStart={startTask}
                onComplete={completeTask}
                onEdit={openEditModal}
                onDelete={deleteTask}
            />
        </div>
    );
}

/* =========================
   Header
========================= */

function TasksHeader({ onCreate }) {
    return (
        <section className="tasks-header">
            <div>
                <span className="tasks-eyebrow">
                    Workspace
                </span>

                <h2>Tasks</h2>

                <p>
                    Manage your tasks and keep track
                    of your progress.
                </p>
            </div>

            <button
                type="button"
                className="tasks-primary-button"
                onClick={onCreate}
            >
                + New task
            </button>
        </section>
    );
}

/* =========================
   Toolbar
========================= */

function TasksToolbar({
    search,
    onSearchChange,
    statusFilter,
    onStatusChange,
    priorityFilter,
    onPriorityChange,
}) {
    return (
        <section className="tasks-toolbar">
            <div className="tasks-search">
                <span>⌕</span>

                <input
                    type="search"
                    value={search}
                    onChange={(event) =>
                        onSearchChange(
                            event.target.value
                        )
                    }
                    placeholder="Search tasks..."
                />
            </div>

            <select
                value={statusFilter}
                onChange={(event) =>
                    onStatusChange(
                        event.target.value
                    )
                }
            >
                <option value="ALL">
                    All statuses
                </option>

                <option value="PENDING">
                    Pending
                </option>

                <option value="IN_PROGRESS">
                    In progress
                </option>

                <option value="COMPLETED">
                    Completed
                </option>
            </select>

            <select
                value={priorityFilter}
                onChange={(event) =>
                    onPriorityChange(
                        event.target.value
                    )
                }
            >
                <option value="ALL">
                    All priorities
                </option>

                <option value="HIGH">
                    High
                </option>

                <option value="MEDIUM">
                    Medium
                </option>

                <option value="LOW">
                    Low
                </option>
            </select>
        </section>
    );
}

/* =========================
   Task Grid
========================= */

function TasksGrid({
    tasks,
    onSelect,
}) {
    if (tasks.length === 0) {
        return (
            <section className="tasks-empty">
                <div className="tasks-empty-icon">
                    ◌
                </div>

                <h3>No tasks found</h3>

                <p>
                    Try changing your search or
                    filters.
                </p>
            </section>
        );
    }

    return (
        <section className="tasks-grid">
            {tasks.map((task) => (
                <TaskCard
                    key={task.id}
                    task={task}
                    onClick={() =>
                        onSelect(task)
                    }
                />
            ))}
        </section>
    );
}

/* =========================
   Task Card
========================= */

function TaskCard({
    task,
    onClick,
}) {
    const statusClass =
        `task-status-${task.status.toLowerCase()}`;

    const priorityClass =
        `task-priority-${task.priority.toLowerCase()}`;

    return (
        <article
            className="task-card"
            onClick={onClick}
        >
            <div className="task-card-top">
                <span
                    className={`task-status ${statusClass}`}
                >
                    {task.status.replace(
                        "_",
                        " "
                    )}
                </span>

                <span
                    className={`task-priority ${priorityClass}`}
                >
                    {task.priority}
                </span>
            </div>

            <div className="task-icon">
                {task.status === "COMPLETED"
                    ? "✓"
                    : "◈"}
            </div>

            <h3>{task.title}</h3>

            <p>
                {task.description ||
                    "No description provided."}
            </p>

            <div className="task-card-footer">
                <span>
                    {task.category ||
                        "Uncategorized"}
                </span>

                <span>
                    {task.dueDate
                        ? `Due ${task.dueDate}`
                        : "No due date"}
                </span>
            </div>
        </article>
    );
}

export default Tasks;