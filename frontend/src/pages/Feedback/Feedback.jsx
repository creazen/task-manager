import { useEffect, useState } from "react";
import { getComments, createComment } from "../../api/comments";
import "./Feedback.css";

function formatDate(date) {
    if (!date) return "";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return "";
    }

    return parsedDate.toLocaleString();
}

function Feedback() {
    const [comments, setComments] = useState([]);
    const [comment, setComment] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        let isMounted = true;

        async function fetchComments() {
            try {
                setIsLoading(true);
                setError("");

                const data = await getComments();

                if (!isMounted) return;

                // Supports both normal and paginated DRF responses.
                const results = Array.isArray(data)
                    ? data
                    : data?.results ?? [];

                setComments(results);
            } catch (err) {
                if (!isMounted) return;

                setError(
                    err.message ||
                    "Could not load comments. Please try again."
                );
            } finally {
                if (isMounted) {
                    setIsLoading(false);
                }
            }
        }

        fetchComments();

        return () => {
            isMounted = false;
        };
    }, []);

    async function handleSubmit(event) {
        event.preventDefault();

        const value = comment.trim();

        if (!value || isSubmitting) return;

        try {
            setIsSubmitting(true);
            setError("");
            setSuccess("");

            const newComment = await createComment(value);

            // Add the comment returned by Django.
            setComments((current) => [
                newComment,
                ...current,
            ]);

            setComment("");
            setSuccess("Your comment was added successfully.");
        } catch (err) {
            const messageError = err.data?.message;

            setError(
                Array.isArray(messageError)
                    ? messageError.join(" ")
                    : typeof messageError === "string"
                        ? messageError
                        : err.message ||
                          "Could not add your comment. Please try again."
            );
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <div className="feedback-page">
            <section className="feedback-intro">
                <div className="feedback-image">
                    <img
                        src="/cool.jpg"
                        alt="Feedback"
                    />
                </div>

                <span className="feedback-eyebrow">
                    Feedback
                </span>

                <h3>
                    Yo-yo, guys, wait a bit before you go out.
                    I wanted your feedback on the project.
                    I really appreciate it.
                </h3>

                <p>
                    Share your thoughts about your
                    experience with the workspace.
                </p>
            </section>

            <section className="feedback-form-section">
                <form
                    className="feedback-form"
                    onSubmit={handleSubmit}
                >
                    <textarea
                        value={comment}
                        onChange={(event) => {
                            setComment(event.target.value);setError("");
                            setSuccess("");
                        }}
                        placeholder="Write your comment..."
                        rows={5}
                        maxLength={5000}
                        disabled={isSubmitting}
                        required
                    />

                    {error && (
                        <p className="feedback-error" role="alert">
                            {error}
                        </p>
                    )}

                    {success && (
                        <p
                            className="feedback-success"
                            role="status"
                        >
                            {success}
                        </p>
                    )}

                    <button
                        type="submit"
                        className="feedback-submit"
                        disabled={
                            isSubmitting || !comment.trim()
                        }
                    >
                        {isSubmitting
                            ? "Adding comment..."
                            : "Add comment →"}
                    </button>
                </form>
            </section>

            <section className="feedback-comments">
                <div className="feedback-comments-header">
                    <span className="feedback-eyebrow">
                        Community
                    </span>

                    <h3>Comments</h3>
                </div>

                <div className="comments-list">
                    {isLoading && (
                        <p>Loading comments...</p>
                    )}

                    {!isLoading &&
                        !error &&
                        comments.length === 0 && (
                            <p>
                                No comments yet. Be the first
                                to share your feedback!
                            </p>
                        )}

                    {!isLoading &&
                        comments.map((item) => (
                            <article
                                className="comment-card"
                                key={item.id}
                            >
                                <div className="comment-avatar">
                                    {item.avatar ? (
                                        <img
                                            src={item.avatar}
                                            alt={item.name || "User"}
                                            style={{
                                                width: "100%",
                                                height: "100%",
                                                objectFit: "cover",
                                                borderRadius: "inherit",
                                            }}
                                        />
                                    ) : (
                                        (item.name || "U")
                                            .charAt(0)
                                            .toUpperCase()
                                    )}
                                </div>

                                <div className="comment-body">
                                    <div className="comment-meta">
                                        <strong>
                                            {item.name || "User"}
                                        </strong>

                                        <span>
                                            {formatDate(item.created_at)}
                                        </span>
                                    </div>

                                    <p>{item.message}</p>
                                </div>
                            </article>
                        ))}
                </div>
            </section>
        </div>
    );
}

export default Feedback;