import "./Thanks.css";

function Thanks() {
    return (
        <div className="thanks-page">
            <div className="thanks-carousel">
                <article className="thanks-card">
                    <div className="thanks-image">
                        <img
                            src="final.jpg"
                            alt="Thank you"
                        />
                    </div>

                    <div className="thanks-content">
                        <span className="thanks-eyebrow">
                            Thank you
                        </span>

                        <h2>
                            Thank you for using our
                            workspace.
                        </h2>

                        <p>
                            We hope this experience helps
                            you stay organized, focused,
                            and in control of your work.
                        </p>
                    </div>
                </article>

                <article className="thanks-card">
                    <div className="thanks-image">
                        <video
                            src="animation.gif.mp4"
                            autoPlay
                            loop
                            muted
                            playsInline
                        />
                    </div>

                    <div className="thanks-content">
                        <span className="thanks-eyebrow">
                            Until next time
                        </span>

                        <h2>
                            See you again soon.
                        </h2>

                        <p>
                            Keep building, keep learning,
                            and keep moving forward.
                        </p>
                    </div>
                </article>
            </div>

            <div className="thanks-hint">
                <span>←</span>
                <span>Swipe to continue</span>
                <span>→</span>
            </div>
        </div>
    );
}

export default Thanks;