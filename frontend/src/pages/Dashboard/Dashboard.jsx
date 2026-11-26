import { useEffect, useState } from "react";

import {
    getTaskStatistics,
    getTasks,
} from "../../api/tasks";

import "./Dashboard.css";

function Dashboard({ onNavigate }) {
    const [stats, setStats] = useState({
        total: 0,
        pending: 0,
        in_progress: 0,
        completed: 0,
    });

    const [recentTask, setRecentTask] = useState(null);
    const [loading, setLoading] = useState(true);
    const [recentTaskLoading, setRecentTaskLoading] = useState(true);
    const [error, setError] = useState("");
    const [recentTaskError, setRecentTaskError] = useState("");

    useEffect(() => {
        async function loadDashboard() {
            try {
                setLoading(true);
                setError("");

                const data = await getTaskStatistics();

                setStats({
                    total: data.total ?? 0,
                    pending: data.pending ?? 0,
                    in_progress: data.in_progress ?? 0,
                    completed: data.completed ?? 0,
                });
            } catch (error) {
                console.error(
                    "Failed to load task statistics:",
                    error
                );

                setError("Unable to load task statistics.");
            } finally {
                setLoading(false);
            }
        }

        async function loadRecentTask() {
            try {
                setRecentTaskLoading(true);
                setRecentTaskError("");

                const data = await getTasks({
                    page_size: 20,
                });

                const tasks = data.results ?? [];

                if (tasks.length === 0) {
                    setRecentTask(null);
                    return;
                }

                // نرتب المهام من الأحدث إلى الأقدم.
                const sortedTasks = [...tasks].sort(
                    (a, b) => {
                        if (a.created_at && b.created_at) {
                            return (
                                new Date(b.created_at).getTime() -
                                new Date(a.created_at).getTime()
                            );
                        }

                        return Number(b.id) - Number(a.id);
                    }
                );

                setRecentTask(sortedTasks[0]);
            } catch (error) {
                console.error(
                    "Failed to load recent task:",
                    error
                );

                setRecentTaskError(
                    "Unable to load recent task."
                );
            } finally {
                setRecentTaskLoading(false);
            }
        }

        loadDashboard();
        loadRecentTask();
    }, []);

    const progress = stats.total > 0
        ? Math.round(
            (stats.completed / stats.total) * 100
        )
        : 0;

    const statCards = [
        {
            label: "Total Tasks",
            value: stats.total,
            note: "All your tasks",
        },
        {
            label: "Completed",
            value: stats.completed,
            note: `${progress}% of all tasks`,
        },
        {
            label: "In Progress",
            value: stats.in_progress,
            note: "Currently being worked on",
        },
        {
            label: "Pending",
            value: stats.pending,
            note: "Waiting to be started",
        },
    ];

    function formatDate(value) {
        if (!value) {
            return "";
        }

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return "";
        }

        return date.toLocaleString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    }

    function formatStatus(status) {
        const statuses = {
            PENDING: "Pending",
            IN_PROGRESS: "In Progress",
            COMPLETED: "Completed",
        };

        return statuses[status] ?? status;
    }

    return (
        <div className="dashboard">
            <section className="dashboard-welcome">
                <div>
                    <span className="dashboard-eyebrow">
                        Overview
                    </span>

                    <h2>
                        Welcome back, Ahmed.
                    </h2>

                    <p>
                        Here's what's happening with your
                        tasks today.
                    </p>
                </div>

                <button
                    type="button"
                    className="dashboard-primary-button"
                    onClick={() => onNavigate("tasks")}
                >
                    View tasks →
                </button>
            </section>

            <section className="dashboard-stats">
                {statCards.map((stat) => (
                    <article
                        className="dashboard-stat"
                        key={stat.label}
                    >
                        <span className="stat-label">
                            {stat.label}
                        </span>

                        <strong className="stat-value">
                            {loading ? "—" : stat.value}
                        </strong>

                        <span className="stat-note">
                            {loading ? "Loading..." : stat.note}
                        </span>
                    </article>
                ))}
            </section>

            {error && (
                <p role="alert">
                    {error}
                </p>
            )}

            <section className="dashboard-progress">
                <div className="progress-header">
                    <div>
                        <span className="section-eyebrow">
                            Productivity
                        </span>

                        <h3>
                            Task completion
                        </h3>
                    </div>

                    <strong>
                        {loading ? "—" : `${progress}%`}
                    </strong>
                </div>

                <div className="progress-bar">
                    <div
                        className="progress-fill"
                        style={{
                            width: `${loading ? 0 : progress}%`,
                        }}
                    />
                </div>

                <div className="progress-footer">
                    <span>
                        {loading
                            ? "Loading..."
                            : `${stats.completed} completed`}
                    </span>

                    <span>
                        {loading
                            ? "Loading..."
                            : `${stats.total - stats.completed} remaining`}
                    </span>
                </div>
            </section>

            <section className="dashboard-activity">
                <div className="section-header">
                    <div>
                        <span className="section-eyebrow">
                            Activity
                        </span>

                        <h3>
                            Recent activity
                        </h3>
                    </div>

                    <button
                        type="button"
                        className="section-link"
                        onClick={() => onNavigate("tasks")}
                    >
                        View all
                    </button>
                </div>

                {recentTaskLoading ? (
                    <div className="activity-empty">
                        <p>Loading recent task...</p>
                    </div>
                ) : recentTaskError ? (
                    <div className="activity-empty">
                        <p>{recentTaskError}</p>
                    </div>
                ) : recentTask ? (
                    <article className="activity-empty">
                        <div className="activity-empty-icon">
                            ✓
                        </div>

                        <h4>
                            {recentTask.title}
                        </h4>

                        <p>
                            {recentTask.description ||
                                "No description provided."}
                        </p>

                        <p>
                            Status:{" "}
                            {formatStatus(recentTask.status)}
                        </p>

                        {recentTask.created_at && (
                            <p>
                                Added:{" "}
                                {formatDate(recentTask.created_at)}
                            </p>
                        )}
                    </article>
                ) : (
                    <div className="activity-empty">
                        <div className="activity-empty-icon">
                            ✓
                        </div>

                        <h4>
                            No tasks yet
                        </h4>

                        <p>
                            Create your first task to see it here.
                        </p>

                        <button
                            type="button"
                            className="section-link"
                            onClick={() => onNavigate("tasks")}
                        >
                            Go to tasks
                        </button>
                    </div>
                )}
            </section>
        </div>
    );
}

export default Dashboard;