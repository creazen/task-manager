import "./NotificationDropdown.css";

function NotificationDropdown({
    notifications,
    onRead,
    onMarkAllRead,
    onClose,
}) {
    const unreadCount = notifications.filter(
        (notification) => !notification.isRead
    ).length;

    return (
        <div
            className="notification-dropdown"
            onMouseDown={(event) =>
                event.stopPropagation()
            }
        >
            <div className="notification-header">
                <div>
                    <span className="notification-eyebrow">
                        Workspace
                    </span>

                    <h3>Notifications</h3>
                </div>

                {unreadCount > 0 && (
                    <button
                        type="button"
                        className="notification-mark-all"
                        onClick={onMarkAllRead}
                    >
                        Mark all
                    </button>
                )}
            </div>

            <div className="notification-list">
                {notifications.length > 0 ? (
                    notifications.map((notification) => (
                        <button
                            type="button"
                            key={notification.id}
                            className={`notification-item ${
                                notification.isRead
                                    ? ""
                                    : "unread"
                            }`}
                            onClick={() =>
                                onRead(notification.id)
                            }
                        >
                            <span className="notification-dot" />

                            <span className="notification-content">
                                <strong>
                                    {notification.title}
                                </strong>

                                <span>
                                    {notification.message}
                                </span>

                                <small>
                                    {notification.time}
                                </small>
                            </span>
                        </button>
                    ))
                ) : (
                    <div className="notification-empty">
                        <span>✓</span>

                        <strong>
                            You're all caught up
                        </strong>

                        <p>
                            No new notifications.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}

export default NotificationDropdown;