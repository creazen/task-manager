import {
    useEffect,
    useRef,
    useState,
} from "react";

import "./TaskModal.css";

const initialForm = {
    title: "",
    description: "",
    priority: "MEDIUM",
    status: "PENDING",
    dueDate: "",
    image: null,
};

/*
Convert API datetime into the format
required by datetime-local.

Example:
2026-10-09T14:30:00Z
        ↓
2026-10-09T14:30
*/
function formatDateTimeForInput(value) {
    if (!value) {
        return "";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return value.slice(0, 16);
    }

    const timezoneOffset =
        date.getTimezoneOffset() * 60000;

    return new Date(
        date.getTime() - timezoneOffset
    )
        .toISOString()
        .slice(0, 16);
}

function TaskModal({
    isOpen,
    onClose,
    onCreate,
    onUpdate,
    task = null,
}) {
    const [form, setForm] = useState(initialForm);

    const [imagePreview, setImagePreview] =
        useState(null);

    const fileInputRef = useRef(null);

    const isEditMode = Boolean(task);

    /*
    Initialize form
    */

    useEffect(() => {
        if (!isOpen) {
            return;
        }

        if (task) {
            setForm({
                title: task.title || "",

                description:
                    task.description || "",

                priority:
                    task.priority || "MEDIUM",

                status:
                    task.status || "PENDING",

                dueDate: formatDateTimeForInput(
                    task.due_date || task.dueDate
                ),

                image: task.image || null,
            });

            setImagePreview(
                typeof task.image === "string"
                    ? task.image
                    : null
            );

            return;
        }

        setForm(initialForm);
        setImagePreview(null);
    }, [isOpen, task]);

    /*
    Cleanup temporary image previews
    */

    useEffect(() => {
        return () => {
            if (
                imagePreview &&
                imagePreview.startsWith("blob:")
            ) {
                URL.revokeObjectURL(imagePreview);
            }
        };
    }, [imagePreview]);

    if (!isOpen) {
        return null;
    }

    /*
    Handle normal form fields
    */

    function handleChange(event) {
        const { name, value } = event.target;

        setForm((current) => ({
            ...current,
            [name]: value,
        }));
    }

    /*
    Handle image selection
    */

    function handleImageChange(event) {
        const file = event.target.files?.[0];

        if (!file) {
            return;
        }

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (!allowedTypes.includes(file.type)) {
            alert(
                "Please select a JPG, PNG, or WEBP image."
            );

            event.target.value = "";

            return;
        }

        const maxSize = 5 * 1024 * 1024;

        if (file.size > maxSize) {
            alert(
                "Image size must be less than 5MB."
            );

            event.target.value = "";

            return;
        }

        if (
            imagePreview &&
            imagePreview.startsWith("blob:")
        ) {
            URL.revokeObjectURL(imagePreview);
        }

        const previewUrl =
            URL.createObjectURL(file);

        setForm((current) => ({
            ...current,
            image: file,
        }));

        setImagePreview(previewUrl);
    }

    /*
    Remove image
    */

    function removeImage() {
        if (
            imagePreview &&
            imagePreview.startsWith("blob:")
        ) {
            URL.revokeObjectURL(imagePreview);
        }

        setImagePreview(null);

        setForm((current) => ({
            ...current,
            image: null,
        }));

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    }

    /*
    Submit form
    */

    function handleSubmit(event) {
        event.preventDefault();

        if (!form.title.trim()) {
            return;
        }

        if (!form.dueDate) {
            alert("Please select a due date and time.");
            return;
        }

        if (isEditMode) {
            const updatedTask = {
                ...task,

                title: form.title.trim(),

                description:
                    form.description.trim(),

                priority: form.priority,

                status: form.status,

                dueDate: form.dueDate,

                image: form.image,
            };

            onUpdate(updatedTask);
        } else {
            const newTask = {
                id: Date.now(),

                title: form.title.trim(),

                description:
                    form.description.trim(),

                priority: form.priority,

                status: form.status,

                dueDate: form.dueDate,

                createdAt: new Date()
                    .toISOString()
                    .split("T")[0],

                category: "Development",

                image: form.image,
            };

            onCreate(newTask);
        }

        setForm(initialForm);
        setImagePreview(null);

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }

        onClose();
    }

    /*
    Render
    */

    return (
        <div
            className="task-modal-overlay"
            onMouseDown={onClose}
        >
            <section
                className="task-modal"
                onMouseDown={(event) =>
                    event.stopPropagation()
                }
                role="dialog"
                aria-modal="true"
                aria-labelledby="task-modal-title"
            >
                <div className="task-modal-header">
                    <div>
                        <span className="task-modal-eyebrow">
                            Task manager
                        </span>

                        <h2 id="task-modal-title">
                            {isEditMode
                                ? "Edit task"
                                : "Create new task"}
                        </h2>

                        <p>
                            {isEditMode
                                ? "Update your task details."
                                : "Add a new task to your workspace."}
                        </p>
                    </div>

                    <button
                        type="button"
                        className="task-modal-close"
                        onClick={onClose}
                        aria-label="Close"
                    >
                        ×
                    </button>
                </div>

                <form
                    className="task-modal-form"
                    onSubmit={handleSubmit}
                >
                    {/* Image */}

                    <div className="task-image-field">
                        <span className="task-image-label">
                            Task image
                        </span>

                        {imagePreview ? (
                            <div className="task-image-preview">
                                <img
                                    src={imagePreview}
                                    alt="Task preview"
                                />

                                <div className="task-image-overlay">
                                    <button
                                        type="button"
                                        onClick={removeImage}
                                    >
                                        Remove image
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <button
                                type="button"
                                className="task-image-upload"
                                onClick={() =>
                                    fileInputRef.current?.click()
                                }
                            >
                                <span className="task-image-upload-icon">
                                    +
                                </span>

                                <strong>
                                    Add task image
                                </strong>

                                <span>
                                    JPG, PNG or WEBP · Max 5MB
                                </span>
                            </button>
                        )}

                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleImageChange}
                            hidden
                        />
                    </div>

                    {/* Title */}

                    <label>
                        Title

                        <input
                            type="text"
                            name="title"
                            value={form.title}
                            onChange={handleChange}
                            placeholder="e.g. Finish React dashboard"
                            autoFocus
                        />
                    </label>

                    {/* Description */}

                    <label>
                        Description

                        <textarea
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                            placeholder="Describe what needs to be done..."
                            rows="4"
                        />
                    </label>

                    {/* Priority + Status */}

                    <div className="task-modal-row">
                        <label>
                            Priority

                            <select
                                name="priority"
                                value={form.priority}
                                onChange={handleChange}
                            >
                                <option value="LOW">
                                    Low
                                </option>

                                <option value="MEDIUM">
                                    Medium
                                </option>

                                <option value="HIGH">
                                    High
                                </option>
                            </select>
                        </label>

                        <label>
                            Status

                            <select
                                name="status"
                                value={form.status}
                                onChange={handleChange}
                            >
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
                        </label>
                    </div>

                    {/* Due date and time */}

                    <label>
                        Due date and time

                        <input
                            type="datetime-local"
                            name="dueDate"
                            value={form.dueDate}
                            onChange={handleChange}
                        />
                    </label>

                    {/* Actions */}

                    <div className="task-modal-actions">
                        <button
                            type="button"
                            className="task-modal-cancel"
                            onClick={onClose}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="task-modal-submit"
                        >
                            {isEditMode
                                ? "Save changes"
                                : "Create task"}
                        </button>
                    </div>
                </form>
            </section>
        </div>
    );
}

export default TaskModal;