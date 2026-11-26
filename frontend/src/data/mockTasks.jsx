const mockTasks = [
    {
        id: 1,
        title: "Learn Django REST Framework",
        description:
            "Study serializers, viewsets, routers, authentication, and permissions.",
        status: "IN_PROGRESS",
        priority: "HIGH",
        dueDate: "2026-08-02",
        createdAt: "2026-07-28",
        category: "Development",
    },

    {
        id: 2,
        title: "Finish React Dashboard",
        description:
            "Complete the dashboard layout and connect the main frontend components.",
        status: "IN_PROGRESS",
        priority: "HIGH",
        dueDate: "2026-08-04",
        createdAt: "2026-07-27",
        category: "Development",
    },

    {
        id: 3,
        title: "Build Task Modal",
        description:
            "Create the interface for adding and editing tasks.",
        status: "PENDING",
        priority: "MEDIUM",
        dueDate: "2026-08-05",
        createdAt: "2026-07-29",
        category: "Development",
    },

    {
        id: 4,
        title: "Review PostgreSQL",
        description:
            "Review relationships, indexes, queries, and database optimization.",
        status: "COMPLETED",
        priority: "LOW",
        dueDate: "2026-07-29",
        createdAt: "2026-07-25",
        category: "Learning",
    },

    {
        id: 5,
        title: "Prepare Portfolio",
        description:
            "Add the latest projects and improve the project descriptions.",
        status: "PENDING",
        priority: "MEDIUM",
        dueDate: "2026-08-08",
        createdAt: "2026-07-30",
        category: "Portfolio",
    },

    {
        id: 6,
        title: "Practice Docker Deployment",
        description:
            "Deploy a Django application using Docker, Gunicorn, and Nginx.",
        status: "COMPLETED",
        priority: "HIGH",
        dueDate: "2026-07-27",
        createdAt: "2026-07-22",
        category: "DevOps",
    },

    {
        id: 7,
        title: "Study React Hooks",
        description:
            "Practice useState, useEffect, useMemo, and custom hooks.",
        status: "PENDING",
        priority: "LOW",
        dueDate: "2026-08-10",
        createdAt: "2026-07-30",
        category: "Learning",
    },

    {
        id: 8,
        title: "Build Notifications UI",
        description:
            "Create the notification panel, unread badge, and read state.",
        status: "IN_PROGRESS",
        priority: "MEDIUM",
        dueDate: "2026-08-06",
        createdAt: "2026-07-29",
        category: "Development",
    },
];

export default mockTasks;