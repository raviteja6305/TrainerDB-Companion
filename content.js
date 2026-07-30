// ==========================================
// TEST - Check if content.js is loaded
// ==========================================
alert("TrainerDB Companion Loaded!");
console.log("TrainerDB Companion Loaded!");

// ==========================================
// Function to extract coach information
// ==========================================
function extractCoachData(cardElement) {

    const nameEl = cardElement.querySelector(
        '.coach-name, .trainer-name, h2, h3, a.profile-link'
    );

    const titleEl = cardElement.querySelector(
        '.badge, .title, .fide-title'
    );

    const priceEl = cardElement.querySelector(
        '.rate, .price, .hourly-rate'
    );

    const linkEl =
        cardElement.querySelector(
            'a[href*="/trainer/"], a[href*="/coach/"]'
        ) || cardElement.closest("a");

    const name = nameEl
        ? nameEl.innerText.trim()
        : "Unknown Trainer";

    const title = titleEl
        ? titleEl.innerText.trim()
        : "Coach";

    const price = priceEl
        ? priceEl.innerText.trim()
        : "Contact for Rate";

    const profileUrl = linkEl
        ? linkEl.href
        : window.location.href;

    const id =
        profileUrl.split("/").pop() ||
        name.replace(/\s+/g, "_").toLowerCase();

    return {
        id,
        name,
        title,
        price,
        profileUrl
    };
}

// ==========================================
// Inject Buttons
// ==========================================
function injectTrainerDBControls() {

    const cards = document.querySelectorAll(
        ".trainer-card, .coach-card, .profile-container, article"
    );

    console.log("Cards Found:", cards.length);

    cards.forEach((card) => {

        if (card.dataset.tdbEnhanced) return;

        card.dataset.tdbEnhanced = "true";

        const coachData = extractCoachData(card);

        const actionContainer = document.createElement("div");
        actionContainer.className = "tdb-companion-actions";

        const bookmarkBtn = document.createElement("button");

        bookmarkBtn.className = "tdb-bookmark-btn";
        bookmarkBtn.innerHTML = "📌 Shortlist Coach";

        chrome.storage.local.get(
            ["shortlistedCoaches"],
            (result) => {

                const list =
                    result.shortlistedCoaches || {};

                if (list[coachData.id]) {

                    bookmarkBtn.innerHTML =
                        "✅ Shortlisted";

                    bookmarkBtn.classList.add(
                        "tdb-active"
                    );

                }

            }
        );

        bookmarkBtn.addEventListener(
            "click",
            (e) => {

                e.preventDefault();
                e.stopPropagation();

                chrome.storage.local.get(
                    ["shortlistedCoaches"],
                    (result) => {

                        const list =
                            result.shortlistedCoaches || {};

                        if (list[coachData.id]) {

                            delete list[coachData.id];

                            bookmarkBtn.innerHTML =
                                "📌 Shortlist Coach";

                            bookmarkBtn.classList.remove(
                                "tdb-active"
                            );

                        } else {

                            list[coachData.id] = {

                                ...coachData,

                                savedAt:
                                    new Date().toLocaleDateString(),

                                notes: ""

                            };

                            bookmarkBtn.innerHTML =
                                "✅ Shortlisted";

                            bookmarkBtn.classList.add(
                                "tdb-active"
                            );

                        }

                        chrome.storage.local.set(
                            {
                                shortlistedCoaches: list
                            },
                            () => {

                                console.log(
                                    "Coach Saved Successfully"
                                );

                            }
                        );

                    }
                );

            }
        );

        actionContainer.appendChild(bookmarkBtn);

        card.appendChild(actionContainer);

    });

}

// ==========================================
// Observe page changes
// ==========================================
const observer = new MutationObserver(() => {

    injectTrainerDBControls();

});

observer.observe(document.body, {

    childList: true,
    subtree: true

});

// ==========================================
// Initial execution
// ==========================================
injectTrainerDBControls();


// ==========================================
// Floating Panel
// ==========================================
const panel = document.createElement("div");

panel.innerHTML = `
<h2>♟️ TrainerDB Companion</h2>

<p><strong>Extension is Working!</strong></p>

<button id="floatingShortlistBtn">
📌 Shortlist Coach
</button>
`;

panel.style.position = "fixed";
panel.style.top = "100px";
panel.style.right = "20px";
panel.style.width = "260px";
panel.style.background = "#ffffff";
panel.style.border = "2px solid #2563eb";
panel.style.padding = "15px";
panel.style.borderRadius = "10px";
panel.style.boxShadow = "0 4px 10px rgba(0,0,0,0.2)";
panel.style.zIndex = "999999";
panel.style.fontFamily = "Arial, sans-serif";

document.body.appendChild(panel);