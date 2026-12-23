const API = window.location.origin;

let currentUser = JSON.parse(localStorage.getItem("raviconnect_user")) || null;
let currentPosts = [];
let selectedImage = "";
let currentChatUser = null;

const $ = (id) => document.getElementById(id);

document.addEventListener("DOMContentLoaded", () => {
    setupAuth();
    setupMainEvents();
    setupPostEvents();
    setupModalEvents();
    setupNavigation();
    setupChat();
    setupPasswordToggle();

    if (currentUser) {
        showApp();
    } else {
        showAuth();
    }
});


/* =========================================================
   AUTH
========================================================= */

function setupAuth() {

    $("showRegister")?.addEventListener("click", () => {
        $("loginBox").classList.add("hidden");
        $("registerBox").classList.remove("hidden");
    });

    $("showLogin")?.addEventListener("click", () => {
        $("registerBox").classList.add("hidden");
        $("loginBox").classList.remove("hidden");
    });

    $("loginForm")?.addEventListener("submit", async (e) => {
        e.preventDefault();

        const email = $("loginEmail").value.trim();
        const password = $("loginPassword").value;

        if (!email || !password) {
            showToast("Please enter email and password.");
            return;
        }

        try {
            const response = await fetch(`${API}/api/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email,
                    password
                })
            });

            const data = await response.json();

            if (!response.ok) {
                showToast(data.message || "Login failed.");
                return;
            }

            currentUser = data.user;

            localStorage.setItem(
                "raviconnect_user",
                JSON.stringify(currentUser)
            );

            showToast("Welcome back 👋");

            setTimeout(() => {
                showApp();
            }, 400);

        } catch (error) {
            console.error(error);
            showToast("Cannot connect to server.");
        }
    });


    $("registerForm")?.addEventListener("submit", async (e) => {
        e.preventDefault();

        const name = $("registerName").value.trim();
        const email = $("registerEmail").value.trim();
        const password = $("registerPassword").value;

        if (!name || !email || !password) {
            showToast("Please fill all fields.");
            return;
        }

        if (password.length < 6) {
            showToast("Password must contain at least 6 characters.");
            return;
        }

        try {

            const response = await fetch(`${API}/api/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name,
                    email,
                    password
                })
            });

            const data = await response.json();

            if (!response.ok) {
                showToast(data.message || "Registration failed.");
                return;
            }

            currentUser = data.user;

            localStorage.setItem(
                "raviconnect_user",
                JSON.stringify(currentUser)
            );

            showToast("Account created successfully 🎉");

            setTimeout(() => {
                showApp();
            }, 400);

        } catch (error) {
            console.error(error);
            showToast("Cannot connect to server.");
        }
    });
}


function showAuth() {
    $("authScreen").classList.remove("hidden");
    $("app").classList.add("hidden");
}


function showApp() {
    $("authScreen").classList.add("hidden");
    $("app").classList.remove("hidden");

    updateUserUI();
    loadFeed();
    loadSuggestions();
    loadNotifications();
}


function logout() {

    localStorage.removeItem("raviconnect_user");

    currentUser = null;

    showToast("Logged out successfully.");

    setTimeout(() => {
        showAuth();
    }, 500);
}


/* =========================================================
   USER UI
========================================================= */

function updateUserUI() {

    if (!currentUser) return;

    const name = currentUser.name || "Ravi";
    const email = currentUser.email || "";

    const avatar =
        currentUser.avatar ||
        `https://i.pravatar.cc/150?u=${encodeURIComponent(email)}`;

    if ($("headerName")) $("headerName").textContent = name;
    if ($("sideProfileName")) $("sideProfileName").textContent = name;
    if ($("sideProfileEmail")) $("sideProfileEmail").textContent = email;

    if ($("headerAvatar")) $("headerAvatar").src = avatar;
    if ($("sideAvatar")) $("sideAvatar").src = avatar;
    if ($("createPostAvatar")) $("createPostAvatar").src = avatar;

    if ($("modalPostAvatar")) $("modalPostAvatar").src = avatar;

    if ($("postAuthorName")) {
        $("postAuthorName").textContent = name;
    }

    if ($("rightProfileName")) {
        $("rightProfileName").textContent = name;
    }

    if ($("rightProfileAvatar")) {
        $("rightProfileAvatar").src = avatar;
    }

    if ($("modalProfileAvatar")) {
        $("modalProfileAvatar").src = avatar;
    }

    if ($("modalProfileName")) {
        $("modalProfileName").textContent = name;
    }

    if ($("modalProfileEmail")) {
        $("modalProfileEmail").textContent = email;
    }

    if ($("modalProfileBio")) {
        $("modalProfileBio").textContent =
            currentUser.bio ||
            "Welcome to my RaviConnect profile. 🌎";
    }
}


/* =========================================================
   MAIN EVENTS
========================================================= */

function setupMainEvents() {

    $("logoutButton")?.addEventListener("click", logout);

    $("profileButton")?.addEventListener("click", openProfile);

    $("rightProfileButton")?.addEventListener(
        "click",
        openProfile
    );

    $("homeButton")?.addEventListener("click", goHome);

    $("homeHeaderButton")?.addEventListener(
        "click",
        goHome
    );

    $("searchButton")?.addEventListener(
        "click",
        searchUsers
    );

    $("searchInput")?.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            searchUsers();
        }
    });

    $("mobileSearchButton")?.addEventListener(
        "click",
        () => {
            const search = $("searchInput");

            if (search) {
                search.focus();
                search.scrollIntoView({
                    behavior: "smooth"
                });
            }

            showToast("Search is available at the top 🔎");
        }
    );

    $("notificationButton")?.addEventListener(
        "click",
        openNotifications
    );

    $("seePeopleButton")?.addEventListener(
        "click",
        openPeople
    );

    $("feedMenu")?.addEventListener(
        "click",
        goHome
    );

    $("myProfileMenu")?.addEventListener(
        "click",
        openProfile
    );

    $("notificationsMenu")?.addEventListener(
        "click",
        openNotifications
    );

    $("friendsMenu")?.addEventListener(
        "click",
        openPeople
    );

    $("exploreMenu")?.addEventListener(
        "click",
        openExplore
    );

    $("reelsMenu")?.addEventListener(
        "click",
        openReels
    );

    $("messagesMenu")?.addEventListener(
        "click",
        openChat
    );

    $("savedMenu")?.addEventListener(
        "click",
        () => {
            showToast("Saved posts will appear here.");
        }
    );
}


/* =========================================================
   NAVIGATION
========================================================= */

function setupNavigation() {

    $("mobileHome")?.addEventListener(
        "click",
        goHome
    );

    $("mobileExplore")?.addEventListener(
        "click",
        openExplore
    );

    $("mobileCreate")?.addEventListener(
        "click",
        openPostModal
    );

    $("mobileReels")?.addEventListener(
        "click",
        openReels
    );

    $("mobileProfile")?.addEventListener(
        "click",
        openProfile
    );

    $("closeReels")?.addEventListener(
        "click",
        closeReels
    );

    $("closeChat")?.addEventListener(
        "click",
        closeChat
    );

    $("viewAllStories")?.addEventListener(
        "click",
        () => {
            showToast("All stories will appear here.");
        }
    );

    document.querySelector(".create-story")
        ?.addEventListener("click", () => {
            showToast("Create your story 📸");
        });
}


function goHome() {

    closeReels();
    closeChat();

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

    loadFeed();

    setActiveMenu("feedMenu");
}


function openExplore() {

    showToast("Explore is loading 🔎");

    setActiveMenu("exploreMenu");

    const feed = $("feed");

    if (!feed) return;

    feed.innerHTML = `
        <div class="post-card">
            <div class="post-header">
                <img src="https://i.pravatar.cc/100?img=47">
                <div class="post-user-info">
                    <strong>Explore RaviConnect</strong>
                    <span>Discover something new</span>
                </div>
            </div>

            <div class="post-content">
                <p>
                    🌎 Explore creators, photography, technology,
                    travel, gaming and amazing communities.
                </p>
            </div>

            <img
                class="post-image"
                src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1000&q=80"
            >

            <div class="post-stats">
                <span>🔥 Trending</span>
                <span>Explore now</span>
            </div>
        </div>
    `;
}


function setActiveMenu(id) {

    document.querySelectorAll(".nav-item")
        .forEach(btn => {
            btn.classList.remove("active");
        });

    $(id)?.classList.add("active");
}


/* =========================================================
   FEED
========================================================= */

async function loadFeed() {

    const feed = $("feed");

    if (!feed) return;

    feed.innerHTML = `
        <div class="loading">
            Loading your feed...
        </div>
    `;

    try {

        const response = await fetch(
            `${API}/api/posts`
        );

        if (!response.ok) {
            throw new Error("Feed error");
        }

        const posts = await response.json();

        currentPosts = posts;

        renderFeed(posts);

    } catch (error) {

        console.error(error);

        feed.innerHTML = `
            <div class="empty-state">
                <h3>Unable to load feed</h3>
                <p>Please make sure the backend is running.</p>
            </div>
        `;
    }
}


function renderFeed(posts) {

    const feed = $("feed");

    if (!feed) return;

    if (!posts || posts.length === 0) {

        feed.innerHTML = `
            <div class="empty-state">
                <h3>Your feed is empty</h3>
                <p>Create your first post 🚀</p>
            </div>
        `;

        updatePostCount(0);
        return;
    }

    updatePostCount(posts.length);

    feed.innerHTML = posts
        .map(post => createPostHTML(post))
        .join("");

    attachPostEvents();
}


function createPostHTML(post) {

    const avatar =
        post.avatar ||
        `https://i.pravatar.cc/100?u=${encodeURIComponent(post.userId || post.userName)}`;

    const likes = Array.isArray(post.likes)
        ? post.likes.length
        : Number(post.likes || 0);

    const comments = Array.isArray(post.comments)
        ? post.comments
        : [];

    const liked =
        Array.isArray(post.likes) &&
        currentUser &&
        post.likes.includes(currentUser.id);

    const time = formatDate(post.createdAt);

    let imageHTML = "";

    if (post.image) {

        imageHTML = `
            <img
                class="post-image"
                src="${escapeAttribute(post.image)}"
                alt="Post image"
            >
        `;
    }

    const commentsHTML = comments
        .slice(-3)
        .map(comment => `
            <div style="
                padding:6px 0;
                font-size:12px;
            ">
                <strong>${escapeHTML(comment.userName)}</strong>
                ${escapeHTML(comment.text)}
            </div>
        `)
        .join("");

    return `
        <article
            class="post-card"
            data-post-id="${post._id || post.id}"
        >

            <div class="post-header">

                <img
                    src="${escapeAttribute(avatar)}"
                    alt="${escapeAttribute(post.userName || "User")}"
                >

                <div class="post-user-info">

                    <strong>
                        ${escapeHTML(post.userName || "RaviConnect User")}
                    </strong>

                    <span>
                        ${time} · 🌎
                    </span>

                </div>

                <button
                    class="post-menu"
                    data-action="menu"
                >
                    ⋯
                </button>

            </div>

            ${
                post.text
                ? `
                    <div class="post-content">
                        <p>${escapeHTML(post.text)}</p>
                    </div>
                `
                : ""
            }

            ${imageHTML}

            <div class="post-stats">

                <span>
                    ❤️ ${likes.toLocaleString()}
                </span>

                <span>
                    ${comments.length} comments · Share
                </span>

            </div>

            <div class="post-actions">

                <button
                    class="${liked ? "liked" : ""}"
                    data-action="like"
                >
                    ${liked ? "❤️" : "♡"} Like
                </button>

                <button data-action="comment">
                    💬 Comment
                </button>

                <button data-action="share">
                    ↗ Share
                </button>

            </div>

            <div class="comment-section">

                ${
                    commentsHTML
                    ? `<div>${commentsHTML}</div>`
                    : ""
                }

                <input
                    class="comment-input"
                    placeholder="Write a comment..."
                    data-action="comment-input"
                >

            </div>

        </article>
    `;
}


function attachPostEvents() {

    document.querySelectorAll(".post-card")
        .forEach(card => {

            const postId =
                card.dataset.postId;

            card.querySelectorAll(
                '[data-action="like"]'
            ).forEach(button => {

                button.addEventListener(
                    "click",
                    () => likePost(postId)
                );
            });


            card.querySelectorAll(
                '[data-action="comment"]'
            ).forEach(button => {

                button.addEventListener(
                    "click",
                    () => focusComment(card)
                );
            });


            const commentInput =
                card.querySelector(
                    '[data-action="comment-input"]'
                );

            commentInput?.addEventListener(
                "keydown",
                (e) => {

                    if (e.key === "Enter") {

                        const text =
                            commentInput.value.trim();

                        if (text) {
                            addComment(
                                postId,
                                text
                            );
                        }
                    }
                }
            );


            card.querySelectorAll(
                '[data-action="share"]'
            ).forEach(button => {

                button.addEventListener(
                    "click",
                    () => sharePost(postId)
                );
            });


            card.querySelectorAll(
                '[data-action="menu"]'
            ).forEach(button => {

                button.addEventListener(
                    "click",
                    () => deleteOrReportPost(postId)
                );
            });
        });
}


/* =========================================================
   POST EVENTS
========================================================= */

function setupPostEvents() {

    $("openPostButton")?.addEventListener(
        "click",
        openPostModal
    );

    $("photoPostButton")?.addEventListener(
        "click",
        () => {
            openPostModal();

            setTimeout(() => {
                $("postImage")?.click();
            }, 200);
        }
    );

    $("videoPostButton")?.addEventListener(
        "click",
        openReels
    );

    $("feelingPostButton")?.addEventListener(
        "click",
        () => {
            openPostModal();

            setTimeout(() => {
                $("postText").value =
                    "I am feeling amazing today! 😊";
            }, 150);
        }
    );

    $("questionPostButton")?.addEventListener(
        "click",
        () => {
            openPostModal();

            setTimeout(() => {
                $("postText").value =
                    "What do you think? 🤔";
            }, 150);
        }
    );

    $("postImage")?.addEventListener(
        "change",
        handleImage
    );

    $("publishPostButton")?.addEventListener(
        "click",
        publishPost
    );

    $("addFeelingButton")?.addEventListener(
        "click",
        () => {
            $("postText").value += " 😊";
        }
    );
}


function openPostModal() {

    $("postModal")?.classList.remove("hidden");

    if ($("postText")) {
        $("postText").focus();
    }
}


function closePostModal() {

    $("postModal")?.classList.add("hidden");

    if ($("postText")) {
        $("postText").value = "";
    }

    if ($("postImage")) {
        $("postImage").value = "";
    }

    selectedImage = "";

    if ($("imagePreview")) {
        $("imagePreview").innerHTML = "";
        $("imagePreview").classList.add("hidden");
    }
}


function handleImage(event) {

    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
        showToast("Please select an image.");
        return;
    }

    if (file.size > 8 * 1024 * 1024) {
        showToast("Image must be smaller than 8 MB.");
        return;
    }

    const reader = new FileReader();

    reader.onload = () => {

        selectedImage = reader.result;

        $("imagePreview").innerHTML = `
            <img
                src="${selectedImage}"
                alt="Preview"
            >
        `;

        $("imagePreview")
            .classList.remove("hidden");
    };

    reader.readAsDataURL(file);
}


async function publishPost() {

    if (!currentUser) {
        showToast("Please login first.");
        return;
    }

    const text =
        $("postText").value.trim();

    if (!text && !selectedImage) {
        showToast("Write something or add a photo.");
        return;
    }

    const button =
        $("publishPostButton");

    button.disabled = true;
    button.textContent = "Publishing...";

    try {

        const response = await fetch(
            `${API}/api/posts`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    userId: currentUser.id,
                    userName: currentUser.name,
                    text,
                    image: selectedImage
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Post failed"
            );
        }

        closePostModal();

        showToast("Post published 🎉");

        await loadFeed();

    } catch (error) {

        console.error(error);

        showToast(
            error.message ||
            "Could not publish post."
        );

    } finally {

        button.disabled = false;
        button.textContent = "Publish";
    }
}


/* =========================================================
   LIKE
========================================================= */

async function likePost(postId) {

    if (!currentUser) return;

    try {

        const response = await fetch(
            `${API}/api/posts/${postId}/like`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    userId: currentUser.id
                })
            }
        );

        if (!response.ok) {
            throw new Error("Like failed");
        }

        await loadFeed();

    } catch (error) {

        console.error(error);

        showToast("Unable to like post.");
    }
}


/* =========================================================
   COMMENTS
========================================================= */

function focusComment(card) {

    const input =
        card.querySelector(".comment-input");

    if (input) {
        input.focus();
    }
}


async function addComment(postId, text) {

    if (!currentUser) return;

    try {

        const response = await fetch(
            `${API}/api/posts/${postId}/comments`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    userId: currentUser.id,
                    userName: currentUser.name,
                    text
                })
            }
        );

        if (!response.ok) {
            throw new Error("Comment failed");
        }

        showToast("Comment added 💬");

        await loadFeed();

    } catch (error) {

        console.error(error);

        showToast("Unable to add comment.");
    }
}


/* =========================================================
   SHARE
========================================================= */

async function sharePost(postId) {

    const url =
        `${window.location.origin}/?post=${postId}`;

    try {

        if (navigator.share) {

            await navigator.share({
                title: "RaviConnect",
                text: "Check out this post on RaviConnect!",
                url
            });

        } else {

            await navigator.clipboard.writeText(url);

            showToast("Post link copied 🔗");
        }

    } catch (error) {

        console.log("Share cancelled.");
    }
}


/* =========================================================
   DELETE / REPORT
========================================================= */

async function deleteOrReportPost(postId) {

    const post =
        currentPosts.find(
            p => String(p._id || p.id) === String(postId)
        );

    if (!post) return;

    if (
        currentUser &&
        String(post.userId) === String(currentUser.id)
    ) {

        const confirmDelete =
            confirm("Delete this post?");

        if (!confirmDelete) return;

        try {

            const response =
                await fetch(
                    `${API}/api/posts/${postId}`,
                    {
                        method: "DELETE"
                    }
                );

            if (!response.ok) {
                throw new Error("Delete failed");
            }

            showToast("Post deleted.");

            await loadFeed();

        } catch (error) {

            console.error(error);

            showToast("Unable to delete post.");
        }

    } else {

        showToast("Post reported. Thank you.");
    }
}


/* =========================================================
   SEARCH
========================================================= */

async function searchUsers() {

    const query =
        $("searchInput").value.trim();

    if (!query) {
        showToast("Type something to search.");
        return;
    }

    try {

        const response =
            await fetch(
                `${API}/api/users/search?q=${encodeURIComponent(query)}`
            );

        const users =
            await response.json();

        if (!users.length) {

            showToast("No users found.");

            return;
        }

        openPeople();

        renderPeople(users);

    } catch (error) {

        console.error(error);

        showToast("Search failed.");
    }
}


/* =========================================================
   SUGGESTIONS
========================================================= */

async function loadSuggestions() {

    const container =
        $("suggestedUsers");

    if (!container) return;

    try {

        const response =
            await fetch(`${API}/api/users`);

        const users =
            await response.json();

        const filtered =
            users.filter(
                user =>
                    !currentUser ||
                    String(user._id || user.id) !==
                    String(currentUser.id)
            );

        container.innerHTML =
            filtered
                .slice(0, 5)
                .map(user => suggestionHTML(user))
                .join("");

        attachFollowEvents();

    } catch (error) {

        console.error(error);

        container.innerHTML = `
            <div class="suggestion-loading">
                No suggestions available.
            </div>
        `;
    }
}


function suggestionHTML(user) {

    const id =
        user._id || user.id;

    const avatar =
        user.avatar ||
        `https://i.pravatar.cc/100?u=${encodeURIComponent(user.email || id)}`;

    return `
        <div class="suggestion-user">

            <img
                src="${escapeAttribute(avatar)}"
                alt=""
            >

            <div class="suggestion-info">

                <strong>
                    ${escapeHTML(user.name)}
                </strong>

                <span>
                    ${user.followers?.length || 0} followers
                </span>

            </div>

            <button
                class="follow-btn"
                data-user-id="${id}"
            >
                Follow
            </button>

        </div>
    `;
}


function attachFollowEvents() {

    document.querySelectorAll(
        ".follow-btn"
    ).forEach(button => {

        button.addEventListener(
            "click",
            () => followUser(
                button.dataset.userId,
                button
            )
        );
    });
}


async function followUser(userId, button) {

    if (!currentUser) return;

    try {

        const response =
            await fetch(
                `${API}/api/users/${userId}/follow`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        followerId: currentUser.id
                    })
                }
            );

        if (!response.ok) {
            throw new Error("Follow failed");
        }

        button.textContent = "Following";
        button.style.color = "#718096";

        showToast("Following successfully 👥");

        loadSuggestions();

    } catch (error) {

        console.error(error);

        showToast("Unable to follow user.");
    }
}


/* =========================================================
   PROFILE
========================================================= */

async function openProfile() {

    if (!currentUser) return;

    $("profileModal")?.classList.remove("hidden");

    updateUserUI();

    try {

        const response =
            await fetch(
                `${API}/api/profile/${currentUser.id}`
            );

        if (!response.ok) return;

        const profile =
            await response.json();

        $("modalPosts").textContent =
            profile.postCount || 0;

        $("modalFollowers").textContent =
            profile.followers?.length || 0;

        $("modalFollowing").textContent =
            profile.following?.length || 0;

        $("sidePostCount").textContent =
            profile.postCount || 0;

        $("sideFollowerCount").textContent =
            profile.followers?.length || 0;

        $("sideFollowingCount").textContent =
            profile.following?.length || 0;

    } catch (error) {

        console.error(error);
    }
}


/* =========================================================
   NOTIFICATIONS
========================================================= */

async function loadNotifications() {

    if (!currentUser) return;

    try {

        const response =
            await fetch(
                `${API}/api/notifications/${currentUser.id}`
            );

        if (!response.ok) return;

        const notifications =
            await response.json();

        const unread =
            notifications.filter(
                n => !n.read
            ).length;

        if ($("notificationCount")) {
            $("notificationCount").textContent =
                unread;
        }

    } catch (error) {

        console.error(error);
    }
}


async function openNotifications() {

    $("notificationModal")
        ?.classList.remove("hidden");

    if (!currentUser) return;

    try {

        const response =
            await fetch(
                `${API}/api/notifications/${currentUser.id}`
            );

        const notifications =
            await response.json();

        if (!notifications.length) {

            $("notificationList").innerHTML = `
                <div class="empty-state">
                    <h3>You're all caught up 🎉</h3>
                    <p>No new notifications.</p>
                </div>
            `;

            return;
        }

        $("notificationList").innerHTML =
            notifications.map(n => `
                <div style="
                    padding:15px 20px;
                    border-bottom:1px solid #eee;
                ">
                    🔔 ${escapeHTML(n.message)}
                    <div style="
                        color:#718096;
                        font-size:10px;
                        margin-top:5px;
                    ">
                        ${formatDate(n.createdAt)}
                    </div>
                </div>
            `).join("");

        $("notificationCount").textContent = "0";

    } catch (error) {

        console.error(error);

        $("notificationList").innerHTML = `
            <div class="empty-state">
                Unable to load notifications.
            </div>
        `;
    }
}


/* =========================================================
   PEOPLE
========================================================= */

async function openPeople() {

    $("peopleModal")
        ?.classList.remove("hidden");

    try {

        const response =
            await fetch(`${API}/api/users`);

        const users =
            await response.json();

        renderPeople(users);

    } catch (error) {

        console.error(error);

        $("peopleList").innerHTML = `
            <div class="empty-state">
                Unable to load people.
            </div>
        `;
    }
}


function renderPeople(users) {

    const container =
        $("peopleList");

    if (!container) return;

    const filtered =
        users.filter(
            user =>
                !currentUser ||
                String(user._id || user.id) !==
                String(currentUser.id)
        );

    if (!filtered.length) {

        container.innerHTML = `
            <div class="empty-state">
                No people found.
            </div>
        `;

        return;
    }

    container.innerHTML =
        filtered.map(user => {

            const id =
                user._id || user.id;

            const avatar =
                user.avatar ||
                `https://i.pravatar.cc/100?u=${encodeURIComponent(user.email || id)}`;

            return `
                <div
                    class="suggestion-user"
                    style="
                        padding:12px 20px;
                        border-bottom:1px solid #eee;
                    "
                >

                    <img
                        src="${escapeAttribute(avatar)}"
                        alt=""
                    >

                    <div class="suggestion-info">

                        <strong>
                            ${escapeHTML(user.name)}
                        </strong>

                        <span>
                            ${user.followers?.length || 0}
                            followers
                        </span>

                    </div>

                    <button
                        class="follow-btn"
                        data-user-id="${id}"
                    >
                        Follow
                    </button>

                </div>
            `;

        }).join("");

    attachFollowEvents();
}


/* =========================================================
   REELS
========================================================= */

function openReels() {

    $("reelsScreen")
        ?.classList.remove("hidden");

    document.body.style.overflow = "hidden";

    setActiveMenu("reelsMenu");
}


function closeReels() {

    $("reelsScreen")
        ?.classList.add("hidden");

    document.body.style.overflow = "";
}


/* =========================================================
   CHAT
========================================================= */

function setupChat() {

    $("sendChatButton")?.addEventListener(
        "click",
        sendChatMessage
    );

    $("chatInput")?.addEventListener(
        "keydown",
        e => {

            if (e.key === "Enter") {
                sendChatMessage();
            }
        }
    );
}


function openChat() {

    $("chatScreen")
        ?.classList.remove("hidden");

    document.body.style.overflow = "hidden";

    setActiveMenu("messagesMenu");
}


function closeChat() {

    $("chatScreen")
        ?.classList.add("hidden");

    document.body.style.overflow = "";
}


function sendChatMessage() {

    const input =
        $("chatInput");

    if (!input) return;

    const text =
        input.value.trim();

    if (!text) return;

    const container =
        $("chatMessages");

    const message =
        document.createElement("div");

    message.className =
        "message sent";

    message.innerHTML = `
        <span>${escapeHTML(text)}</span>
        <small>Now</small>
    `;

    container.appendChild(message);

    input.value = "";

    container.scrollTop =
        container.scrollHeight;

    showToast("Message sent 💬");
}


/* =========================================================
   MODALS
========================================================= */

function setupModalEvents() {

    $("closePostModal")?.addEventListener(
        "click",
        closePostModal
    );

    $("closeProfileModal")?.addEventListener(
        "click",
        () => {
            $("profileModal")
                ?.classList.add("hidden");
        }
    );

    $("closeNotificationModal")?.addEventListener(
        "click",
        () => {
            $("notificationModal")
                ?.classList.add("hidden");
        }
    );

    $("closePeopleModal")?.addEventListener(
        "click",
        () => {
            $("peopleModal")
                ?.classList.add("hidden");
        }
    );


    document.querySelectorAll(".modal-overlay")
        .forEach(overlay => {

            overlay.addEventListener(
                "click",
                () => {

                    const modal =
                        overlay.closest(".modal");

                    modal?.classList.add("hidden");
                }
            );
        });


    document.addEventListener(
        "keydown",
        e => {

            if (e.key !== "Escape") return;

            document.querySelectorAll(
                ".modal:not(.hidden)"
            ).forEach(modal => {
                modal.classList.add("hidden");
            });

            closeReels();
            closeChat();
        }
    );
}


/* =========================================================
   PASSWORD
========================================================= */

function setupPasswordToggle() {

    $("toggleLoginPassword")
        ?.addEventListener(
            "click",
            () => {

                const input =
                    $("loginPassword");

                if (!input) return;

                if (input.type === "password") {

                    input.type = "text";

                } else {

                    input.type = "password";
                }
            }
        );
}


/* =========================================================
   HELPERS
========================================================= */

function updatePostCount(count) {

    if ($("sidePostCount")) {
        $("sidePostCount").textContent =
            count;
    }
}


function formatDate(date) {

    if (!date) return "Just now";

    const value =
        new Date(date);

    if (Number.isNaN(value.getTime())) {
        return "Just now";
    }

    const now =
        new Date();

    const diff =
        Math.floor(
            (now - value) / 1000
        );

    if (diff < 60) {
        return "Just now";
    }

    if (diff < 3600) {
        return `${Math.floor(diff / 60)}m`;
    }

    if (diff < 86400) {
        return `${Math.floor(diff / 3600)}h`;
    }

    if (diff < 604800) {
        return `${Math.floor(diff / 86400)}d`;
    }

    return value.toLocaleDateString();
}


function showToast(message) {

    const toast =
        $("toast");

    const text =
        $("toastMessage");

    if (!toast || !text) return;

    text.textContent =
        message;

    toast.classList.add("show");

    clearTimeout(
        window.toastTimer
    );

    window.toastTimer =
        setTimeout(() => {
            toast.classList.remove("show");
        }, 2500);
}


function escapeHTML(value) {

    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}


function escapeAttribute(value) {

    return escapeHTML(value);
}