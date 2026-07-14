// script.js

const $ = (selector, parent = document) => {
    return parent.querySelector(selector);
};

const $$ = (selector, parent = document) => {
    return [...parent.querySelectorAll(selector)];
};


const toast = $("#toast");

let toastTimer;


function showToast(message) {
    if (!toast) {
        return;
    }

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 1800);
}


/* DARK MODE */

function applyTheme(isDark) {
    document.body.classList.toggle("dark", isDark);

    localStorage.setItem(
        "pixora-theme",
        isDark ? "dark" : "light"
    );

    $$("#themeButton, #mobileTheme").forEach((button) => {
        button.textContent = isDark ? "☀" : "☾";
    });
}


const savedTheme =
    localStorage.getItem("pixora-theme") === "dark";

applyTheme(savedTheme);


$$("#themeButton, #mobileTheme").forEach((button) => {
    button.addEventListener("click", () => {
        const darkMode =
            !document.body.classList.contains("dark");

        applyTheme(darkMode);
    });
});


/* POST INTERACTIONS */

$$(".post-card").forEach((card, index) => {
    const likeButton = $(".like-button", card);
    const likeCount = $(".like-count", card);
    const postImage = $(".post-image", card);
    const bigHeart = $(".big-heart", card);
    const saveButton = $(".save-button", card);
    const commentButton = $(".comment-button", card);
    const commentsButton = $(".comments-button", card);
    const commentsList = $(".comments-list", card);
    const commentForm = $(".comment-form", card);
    const commentInput = commentForm
        ? $("input", commentForm)
        : null;

    const commentSubmit = commentForm
        ? $("button", commentForm)
        : null;

    const shareButton = $(".share-button", card);

    let totalLikes = Number(likeCount?.textContent) || 0;

    const storageKey = `pixora-post-${index}`;

    const savedState = JSON.parse(
        localStorage.getItem(storageKey) || "{}"
    );


    function savePostState() {
        localStorage.setItem(
            storageKey,
            JSON.stringify({
                liked: likeButton?.dataset.liked === "true",
                saved: saveButton?.dataset.saved === "true"
            })
        );
    }


    function setLike(isLiked) {
        if (!likeButton || !likeCount) {
            return;
        }

        const oldValue =
            likeButton.dataset.liked === "true";

        if (oldValue !== isLiked) {
            totalLikes += isLiked ? 1 : -1;
        }

        likeButton.dataset.liked = String(isLiked);
        likeButton.textContent = isLiked ? "♥" : "♡";
        likeButton.classList.toggle("liked", isLiked);

        likeCount.textContent = Math.max(0, totalLikes);

        savePostState();
    }


    if (savedState.liked) {
        setLike(true);
    }


    if (savedState.saved && saveButton) {
        saveButton.dataset.saved = "true";
        saveButton.textContent = "▰";
        saveButton.classList.add("saved");
    }


    likeButton?.addEventListener("click", () => {
        const isLiked =
            likeButton.dataset.liked === "true";

        setLike(!isLiked);

        likeButton.classList.add("like-animation");

        setTimeout(() => {
            likeButton.classList.remove("like-animation");
        }, 300);
    });


    postImage?.addEventListener("dblclick", () => {
        const isLiked =
            likeButton.dataset.liked === "true";

        if (!isLiked) {
            setLike(true);
        }

        if (bigHeart) {
            bigHeart.classList.remove("show");

            void bigHeart.offsetWidth;

            bigHeart.classList.add("show");
        }
    });


    saveButton?.addEventListener("click", () => {
        const isSaved =
            saveButton.dataset.saved === "true";

        const newSavedState = !isSaved;

        saveButton.dataset.saved =
            String(newSavedState);

        saveButton.textContent =
            newSavedState ? "▰" : "▱";

        saveButton.classList.toggle(
            "saved",
            newSavedState
        );

        savePostState();

        showToast(
            newSavedState
                ? "Post saved"
                : "Removed from saved"
        );
    });


    function openComments() {
        commentsList?.classList.remove("hidden");
        commentInput?.focus();
    }


    commentButton?.addEventListener(
        "click",
        openComments
    );


    commentsButton?.addEventListener("click", () => {
        commentsList?.classList.toggle("hidden");

        const hidden =
            commentsList?.classList.contains("hidden");

        commentsButton.textContent =
            hidden
                ? "View comments"
                : "Hide comments";
    });


    commentInput?.addEventListener("input", () => {
        commentSubmit.disabled =
            !commentInput.value.trim();
    });


    commentForm?.addEventListener("submit", (event) => {
        event.preventDefault();

        const commentText =
            commentInput.value.trim();

        if (!commentText) {
            return;
        }

        const safeComment = commentText.replace(
            /[<>]/g,
            ""
        );

        commentsList.classList.remove("hidden");

        commentsList.insertAdjacentHTML(
            "beforeend",
            `
        <p>
          <strong>arun_codes</strong>
          ${safeComment}
        </p>
      `
        );

        commentInput.value = "";
        commentSubmit.disabled = true;

        commentsButton.textContent = "Hide comments";

        showToast("Comment added");
    });


    shareButton?.addEventListener(
        "click",
        async () => {
            const shareData = {
                title: "Pixora post",
                text: $(".caption", card)?.innerText,
                url: window.location.href
            };

            try {
                if (navigator.share) {
                    await navigator.share(shareData);
                } else {
                    await navigator.clipboard.writeText(
                        window.location.href
                    );

                    showToast("Post link copied");
                }
            } catch (error) {
                if (error.name !== "AbortError") {
                    showToast("Could not share post");
                }
            }
        }
    );


    $(".more-button", card)?.addEventListener(
        "click",
        () => {
            showToast("Post options opened");
        }
    );
});


/* FOLLOW BUTTONS */

$$(".follow-button").forEach((button) => {
    button.addEventListener("click", () => {
        const isFollowing =
            button.classList.toggle("following");

        button.textContent =
            isFollowing ? "Following" : "Follow";

        showToast(
            isFollowing
                ? "Following user"
                : "Unfollowed user"
        );
    });
});


$("#seeAllSuggestions")?.addEventListener(
    "click",
    () => {
        showToast("All suggestions are already shown");
    }
);


/* NAVIGATION BUTTONS */

$("#messageButton")?.addEventListener(
    "click",
    () => {
        showToast("No new messages");
    }
);


$$("#exploreButton, #mobileExplore").forEach(
    (button) => {
        button.addEventListener("click", () => {
            showToast("Explore section opened");
        });
    }
);


$("#mobileCreate")?.addEventListener(
    "click",
    () => {
        showToast("Create post button clicked");
    }
);


/* SEARCH */

const searchInput = $("#searchInput");
const clearSearchButton = $("#clearSearch");
const emptySearch = $("#emptySearch");


function filterPosts() {
    if (!searchInput) {
        return;
    }

    const searchText =
        searchInput.value.trim().toLowerCase();

    clearSearchButton.style.display =
        searchText ? "block" : "none";

    let visiblePosts = 0;

    $$(".post-card").forEach((card) => {
        const searchableText =
            `${card.dataset.search} ${card.innerText}`
                .toLowerCase();

        const matches =
            searchableText.includes(searchText);

        card.classList.toggle(
            "hidden",
            !matches
        );

        if (matches) {
            visiblePosts++;
        }
    });

    emptySearch?.classList.toggle(
        "hidden",
        visiblePosts > 0 || !searchText
    );
}


searchInput?.addEventListener(
    "input",
    filterPosts
);


clearSearchButton?.addEventListener(
    "click",
    () => {
        searchInput.value = "";

        filterPosts();

        searchInput.focus();
    }
);


/* STORY VIEWER */

const storyModal = $("#storyModal");


$$(".story").forEach((story) => {
    story.addEventListener("click", () => {
        if (!storyModal) {
            return;
        }

        story.classList.add("viewed");

        $("#storyName").textContent =
            story.dataset.name;

        $("#storyImage").src =
            story.dataset.image;

        $("#storyAvatar").src =
            $("img", story).src;

        storyModal.classList.remove("hidden");

        const progressBar =
            $(".story-progress", storyModal);

        progressBar.classList.remove("play");

        void progressBar.offsetWidth;

        progressBar.classList.add("play");

        clearTimeout(storyModal.storyTimer);

        storyModal.storyTimer = setTimeout(() => {
            storyModal.classList.add("hidden");
        }, 5000);
    });
});


function closeStory() {
    if (!storyModal) {
        return;
    }

    storyModal.classList.add("hidden");

    clearTimeout(storyModal.storyTimer);
}


$(".modal-close", storyModal)?.addEventListener(
    "click",
    closeStory
);


storyModal?.addEventListener("click", (event) => {
    if (event.target === storyModal) {
        closeStory();
    }
});


/* PROFILE TABS */

const profileTabs = $$(".profile-tab");


profileTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
        profileTabs.forEach((item) => {
            item.classList.remove("active-tab");
        });

        tab.classList.add("active-tab");

        $$(".tab-panel").forEach((panel) => {
            panel.classList.remove("active-panel");
        });

        const selectedPanel = $(
            `#${tab.dataset.tab}Panel`
        );

        selectedPanel?.classList.add(
            "active-panel"
        );
    });
});


/* EDIT PROFILE */

const editModal = $("#editModal");


$("#editProfile")?.addEventListener(
    "click",
    () => {
        editModal.classList.remove("hidden");
    }
);


$(".dialog-close", editModal)?.addEventListener(
    "click",
    () => {
        editModal.classList.add("hidden");
    }
);


editModal?.addEventListener(
    "click",
    (event) => {
        if (event.target === editModal) {
            editModal.classList.add("hidden");
        }
    }
);


$("#saveProfile")?.addEventListener(
    "click",
    () => {
        const newName =
            $("#editName").value.trim();

        const newBio =
            $("#editBio").value.trim();

        if (newName) {
            $(".profile-bio h3").textContent =
                newName;
        }

        if (newBio) {
            const bioLines = $$(".profile-bio p");

            if (bioLines[1]) {
                bioLines[1].textContent =
                    newBio;
            }
        }

        editModal.classList.add("hidden");

        showToast("Profile updated");
    }
);


/* SHARE PROFILE */

$("#shareProfile")?.addEventListener(
    "click",
    async () => {
        try {
            await navigator.clipboard.writeText(
                window.location.href
            );

            showToast("Profile link copied");
        } catch {
            showToast("Unable to copy profile link");
        }
    }
);


$("#settingsButton")?.addEventListener(
    "click",
    () => {
        showToast("Settings opened");
    }
);


$$(".photo-item").forEach((item) => {
    item.addEventListener("click", () => {
        showToast("Post preview opened");
    });
});


document.addEventListener(
    "keydown",
    (event) => {
        if (event.key === "Escape") {
            closeStory();

            editModal?.classList.add("hidden");
        }
    }
);