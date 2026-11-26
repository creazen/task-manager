import { useEffect, useRef, useState } from "react";
import { getProfile, updateProfile } from "../../api/profile";
import "./Profile.css";

function Profile() {
    const [user, setUser] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const [form, setForm] = useState({
        name: "",
        bio: "",
    });

    const [imageFiles, setImageFiles] = useState({
        avatar: null,
        cover: null,
    });

    const avatarInputRef = useRef(null);
    const coverInputRef = useRef(null);

    useEffect(() => {
        let isMounted = true;

        async function loadProfile() {
            try {
                setLoading(true);
                setError("");

                const data = await getProfile();

                if (!isMounted) return;

                const profile = {
                    name: data.username || "",
                    email: data.email || "",
                    bio: data.bio || "",
                    avatar: data.avatar || "",
                    cover: data.cover || "",
                    dateJoined: data.date_joined || "",
                };

                setUser(profile);

                setForm({
                    name: profile.name,
                    bio: profile.bio,
                });
            } catch (error) {
                console.error("Failed to load profile:", error);

                if (isMounted) {
                    setError(
                        error.data?.detail ||
                        "Unable to load your profile. Please try again."
                    );
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        }

        loadProfile();

        return () => {
            isMounted = false;
        };
    }, []);

    useEffect(() => {
        return () => {
            if (user?.avatar?.startsWith("blob:")) {
                URL.revokeObjectURL(user.avatar);
            }

            if (user?.cover?.startsWith("blob:")) {
                URL.revokeObjectURL(user.cover);
            }
        };
    }, [user?.avatar, user?.cover]);

    function handleChange(event) {
        const { name, value } = event.target;

        setForm((current) => ({
            ...current,
            [name]: value,
        }));
    }

    function handleImageChange(event, type) {
        const file = event.target.files?.[0];

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (!allowedTypes.includes(file.type)) {
            alert("Please select a JPG, PNG, or WEBP image.");
            event.target.value = "";
            return;
        }

        const maxSize = 5 * 1024 * 1024;

        if (file.size > maxSize) {
            alert("Image size must be less than 5MB.");
            event.target.value = "";
            return;
        }

        const imageUrl = URL.createObjectURL(file);

        setUser((current) => {
            const oldImage = current[type];

            if (oldImage?.startsWith("blob:")) {
                URL.revokeObjectURL(oldImage);
            }

            return {
                ...current,
                [type]: imageUrl,
            };
        });

        setImageFiles((current) => ({
            ...current,
            [type]: file,
        }));

        event.target.value = "";
    }

    function handleAvatarChange(event) {
        handleImageChange(event, "avatar");
    }

    function handleCoverChange(event) {
        handleImageChange(event, "cover");
    }

    async function handleSave() {
        try {
            setSaving(true);
            setError("");

            const profileData = {
                bio: form.bio,
            };

            if (imageFiles.avatar) {
                profileData.avatar = imageFiles.avatar;
            }if (imageFiles.cover) {
                profileData.cover = imageFiles.cover;
            }

            const data = await updateProfile(profileData);

            setUser((current) => ({
                ...current,
                bio: data.bio ?? current.bio,
                avatar: data.avatar ?? current.avatar,
                cover: data.cover ?? current.cover,
            }));

            setImageFiles({
                avatar: null,
                cover: null,
            });

            setIsEditing(false);
        } catch (error) {
            console.error("Failed to update profile:", error);

            setError(
                error.data?.detail ||
                "Unable to save your changes. Please try again."
            );
        } finally {
            setSaving(false);
        }
    }

    function handleCancel() {
        setForm({
            name: user.name,
            bio: user.bio,
        });

        setImageFiles({
            avatar: null,
            cover: null,
        });

        setIsEditing(false);
        setError("");
    }

    function startEditing() {
        setForm({
            name: user.name,
            bio: user.bio,
        });

        setImageFiles({
            avatar: null,
            cover: null,
        });

        setError("");
        setIsEditing(true);
    }

    if (loading) {
        return (
            <div className="profile-page">
                <section className="profile-card">
                    <div className="profile-main">
                        <p>Loading profile...</p>
                    </div>
                </section>
            </div>
        );
    }

    if (error && !user) {
        return (
            <div className="profile-page">
                <section className="profile-card">
                    <div className="profile-main">
                        <p role="alert">{error}</p>

                        <button
                            type="button"
                            className="profile-edit-button"
                            onClick={() => window.location.reload()}
                        >
                            Try again
                        </button>
                    </div>
                </section>
            </div>
        );
    }

    if (!user) return null;

    return (
        <div className="profile-page">
            <section className="profile-card">
                <div className="profile-cover">
                    {user.cover ? (
                        <img src={user.cover} alt="Profile cover" />
                    ) : (
                        <div className="profile-cover-placeholder">
                            <span>Cover</span>
                        </div>
                    )}

                    {isEditing && (
                        <>
                            <button
                                type="button"
                                className="profile-cover-button"
                                onClick={() => coverInputRef.current?.click()}
                            >
                                Change cover
                            </button>

                            <input
                                ref={coverInputRef}
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={handleCoverChange}
                                hidden
                            />
                        </>
                    )}
                </div>

                <div className="profile-main">
                    <div className="profile-avatar">
                        {user.avatar ? (
                            <img src={user.avatar} alt={user.name} />
                        ) : (
                            <span>
                                {user.name.charAt(0).toUpperCase()}
                            </span>
                        )}
                    </div>{isEditing && (
                        <>
                            <button
                                type="button"
                                className="profile-avatar-button"
                                onClick={() => avatarInputRef.current?.click()}
                            >
                                Change photo
                            </button>

                            <input
                                ref={avatarInputRef}
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={handleAvatarChange}
                                hidden
                            />
                        </>
                    )}

                    {!isEditing ? (
                        <>
                            <h2>{user.name}</h2>

                            <p className="profile-bio">
                                {user.bio || "No bio added yet."}
                            </p>

                            <span className="profile-email">
                                {user.email}
                            </span>

                            <button
                                type="button"
                                className="profile-edit-button"
                                onClick={startEditing}
                            >
                                Edit profile
                            </button>
                        </>
                    ) : (
                        <div className="profile-form">
                            {error && (
                                <p role="alert">{error}</p>
                            )}

                            <label>
                                Username

                                <input
                                    type="text"
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    disabled
                                />
                            </label>

                            <label>
                                Bio

                                <textarea
                                    name="bio"
                                    value={form.bio}
                                    onChange={handleChange}
                                    rows="4"
                                />
                            </label>

                            <div className="profile-form-actions">
                                <button
                                    type="button"
                                    className="profile-cancel-button"
                                    onClick={handleCancel}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="button"
                                    className="profile-save-button"
                                    onClick={handleSave}
                                    disabled={saving}
                                >
                                    {saving ? "Saving..." : "Save changes"}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}

export default Profile;