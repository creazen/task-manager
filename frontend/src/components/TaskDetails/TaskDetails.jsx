import { useEffect, useState } from "react";

import "./TaskDetails.css";

function TaskDetails({
    task,
    onClose,
    onStart,
    onComplete,
    onEdit,
    onDelete,
}) {
    const [imageUrl, setImageUrl] = useState(null);

    useEffect(() => {
        if (!task?.image) {
            setImageUrl(null);
            return;
        }

        if (typeof task.image === "string") {
            setImageUrl(task.image);
            return;
        }

        const objectUrl =
            URL.createObjectURL(task.image);

        setImageUrl(objectUrl);

        return () => {
            URL.revokeObjectURL(objectUrl);
        };
    }, [task?.image]);

    if (!task) {
        return null;
    }

    function handleDelete() {
        const confirmed = window.confirm(
            "Are you sure you want to delete this task?"
        );

        if (confirmed) {
            onDelete(task.id);
        }
    }

    function handleEdit() {
        onEdit(task);
    }

    return (
        <div
            className="task-details-overlay"
            onMouseDown={onClose}
        >
            <section
                className="task-details"
                onMouseDown={(event) =>
                    event.stopPropagation()
                }
                role="dialog"
                aria-modal="true"
                aria-labelledby="task-details-title"
            >
                <div className="task-details-header">
                    <div>
                        <span className="task-details-eyebrow">
                            Task details
                        </span>

                        <h2 id="task-details-title">
                            {task.title}
                        </h2>
                    </div>

                    <button
                        type="button"
                        className="task-details-close"
                        onClick={onClose}
                        aria-label="Close"
                    >
                        ×
                    </button>
                </div>

                {imageUrl && (
                    <div className="task-details-image">
                        <img
                            src={imageUrl}
                            alt={task.title}
                        />
                    </div>
                )}

                <div className="task-details-status-row">
                    <span
                        className={`task-status task-status-${task.status.toLowerCase()}`}
                    >
                        {task.status.replace("_", " ")}
                    </span>

                    <span
                        className={`task-priority task-priority-${task.priority.toLowerCase()}`}
                    >
                        {task.priority} priority
                    </span>
                </div>

                <div className="task-details-content">
                    <span className="task-details-label">
                        Description
                    </span>

                    <p>
                        {task.description ||
                            "No description provided."}
                    </p>
                </div>

                <div className="task-details-meta">
                    <div>
                        <span className="task-details-label">
                            Category
                        </span>

                        <strong>
                            {task.category ||
                                "Uncategorized"}
                        </strong>
                    </div>

                    <div>
                        <span className="task-details-label">
                            Due date
                        </span>

                        <strong>
                            {task.dueDate ||
                                "No due date"}
                        </strong>
                    </div><div>
                        <span className="task-details-label">
                            Created
                        </span>

                        <strong>
                            {task.createdAt ||
                                "Unknown"}
                        </strong>
                    </div>
                </div>

                <div className="task-details-actions">
                    {task.status === "PENDING" && (
                        <button
                            type="button"
                            className="task-action-primary"
                            onClick={() =>
                                onStart(task.id)
                            }
                        >
                            Start task
                        </button>
                    )}

                    {task.status === "IN_PROGRESS" && (
                        <button
                            type="button"
                            className="task-action-primary"
                            onClick={() =>
                                onComplete(task.id)
                            }
                        >
                            Complete task
                        </button>
                    )}

                    {task.status === "COMPLETED" && (
                        <span className="task-completed-message">
                            ✓ Task completed
                        </span>
                    )}

                    <button
                        type="button"
                        className="task-action-secondary"
                        onClick={handleEdit}
                    >
                        Edit
                    </button>

                    <button
                        type="button"
                        className="task-action-danger"
                        onClick={handleDelete}
                    >
                        Delete
                    </button>
                </div>
            </section>
        </div>
    );
}

export default TaskDetails;