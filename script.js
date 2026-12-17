
/* 1. SELECT HTML ELEMENTS */

const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

const themeToggle = document.querySelector(".theme-toggle");

const searchInput = document.querySelector("#searchInput");
const categoryFilter = document.querySelector("#categoryFilter");
const statusFilter = document.querySelector("#statusFilter");

const itemsGrid = document.querySelector("#itemsGrid");
const emptyMessage = document.querySelector("#emptyMessage");

const reportLostBtn = document.querySelector("#reportLost");
const reportFoundBtn = document.querySelector("#reportFound");


/* 2. MOBILE NAVIGATION */

if (menuToggle && navLinks) {

    menuToggle.addEventListener("click", () => {
        navLinks.classList.toggle("show");
    });

    navLinks.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            navLinks.classList.remove("show");
        });
    });
}


/* 3. LIGHT AND DARK THEME */

if (themeToggle) {

    const savedTheme = localStorage.getItem("findit-theme");

    if (savedTheme === "light") {
        document.body.classList.add("light-mode");
        themeToggle.textContent = "☀";
    } else {
        themeToggle.textContent = "☾";
    }

    themeToggle.addEventListener("click", () => {

        document.body.classList.toggle("light-mode");

        const isLight =
            document.body.classList.contains("light-mode");

        themeToggle.textContent = isLight ? "☀" : "☾";

        localStorage.setItem(
            "findit-theme",
            isLight ? "light" : "dark"
        );
    });
}


/* 4. SEARCH AND FILTER ITEMS */

function filterItems() {

    const searchValue =
        searchInput.value.toLowerCase().trim();

    const selectedCategory = categoryFilter.value;
    const selectedStatus = statusFilter.value;

    const cards = itemsGrid.querySelectorAll(".item-card");

    let visibleCount = 0;

    cards.forEach(card => {

        const title =
            card.querySelector("h3")?.textContent.toLowerCase() || "";

        const description =
            card.querySelector("p")?.textContent.toLowerCase() || "";

        const category = card.dataset.category;
        const status = card.dataset.status;

        const matchesSearch =
            title.includes(searchValue) ||
            description.includes(searchValue);

        const matchesCategory =
            selectedCategory === "all" ||
            category === selectedCategory;

        const matchesStatus =
            selectedStatus === "all" ||
            status === selectedStatus;

        const shouldShow =
            matchesSearch &&
            matchesCategory &&
            matchesStatus;

        card.style.display = shouldShow ? "" : "none";

        if (shouldShow) {
            visibleCount++;
        }
    });

    if (emptyMessage) {
        emptyMessage.style.display =
            visibleCount === 0 ? "block" : "none";
    }
}

if (searchInput) {
    searchInput.addEventListener("input", filterItems);
}

if (categoryFilter) {
    categoryFilter.addEventListener("change", filterItems);
}

if (statusFilter) {
    statusFilter.addEventListener("change", filterItems);
}


/* 5. ITEM DETAILS MODAL */

function showItemDetails(card) {

    const title =
        card.querySelector("h3")?.textContent || "Unknown item";

    const description =
        card.querySelector("p")?.textContent || "No description available.";

    const image =
        card.querySelector("img")?.src || "";

    const category = card.dataset.category || "Unknown";

    const status = card.dataset.status || "Unknown";

    const modal = document.createElement("div");

    modal.className = "findit-modal";

    modal.innerHTML = `
        <div class="modal-content">

            <button class="modal-close" aria-label="Close">&times;</button>

            <img src="${image}" alt="${title}" class="modal-image">

            <h2>${escapeHTML(title)}</h2>

            <p>${escapeHTML(description)}</p>

            <div class="modal-information">
                <p><strong>Category:</strong> ${escapeHTML(category)}</p>
                <p><strong>Status:</strong> ${escapeHTML(status)}</p>
            </div>

            <button class="btn btn-primary claim-button">
                Submit a Claim
            </button>

        </div>
    `;

    document.body.appendChild(modal);

    modal.querySelector(".modal-close").addEventListener("click", () => {
        modal.remove();
    });

    modal.addEventListener("click", event => {
        if (event.target === modal) {
            modal.remove();
        }
    });

    modal.querySelector(".claim-button").addEventListener("click", () => {

        modal.remove();

        alert(
            "Claim requests are currently a demonstration feature. " +
            "Contact the university administration to verify ownership."
        );
    });
}


/* 6. ITEM DETAILS BUTTON EVENTS */

itemsGrid.addEventListener("click", event => {

    const detailsButton = event.target.closest("[data-item]");

    if (!detailsButton) return;

    const card = detailsButton.closest(".item-card");

    if (card) {
        showItemDetails(card);
    }
});


/* 7. SAFE HTML TEXT */

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, character => {

        const characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return characters[character];
    });
}


/* 8. LOAD SAVED REPORTS */

function getSavedReports() {

    try {
        return JSON.parse(
            localStorage.getItem("findit-reports")
        ) || [];
    } catch (error) {
        return [];
    }
}



/* 9. DISPLAY NEW REPORTS */

function displayReport(report) {

    const card = document.createElement("article");

    card.className = "item-card";
    card.dataset.category = report.category;
    card.dataset.status = report.status;

    // Image container
    const imageContainer = document.createElement("div");
    imageContainer.className = "item-image";

    if (report.image) {

        const image = document.createElement("img");

        image.src = report.image;
        image.alt = report.title;

        image.onerror = () => {
            image.onerror = null;

            const placeholder = document.createElement("div");
            placeholder.className = "item-image-placeholder";
            placeholder.textContent = "?";

            imageContainer.replaceChildren(placeholder);
        };

        imageContainer.appendChild(image);

    } else {

        const placeholder = document.createElement("div");

        placeholder.className = "item-image-placeholder";
        placeholder.textContent = "?";

        imageContainer.appendChild(placeholder);
    }

    // Status badge
    const statusBadge = document.createElement("span");

    statusBadge.className = "status-badge " + report.status;
    statusBadge.textContent =
        report.status === "lost" ? "Lost" : "Found";

    imageContainer.appendChild(statusBadge);

    // Item information
    const info = document.createElement("div");
    info.className = "item-info";

    const title = document.createElement("h3");
    title.textContent = report.title;

    const description = document.createElement("p");
    description.textContent = report.description;

    // Location information
    const location = document.createElement("div");
    location.className = "item-location";

    const locationText = document.createElement("span");
    locationText.textContent = "📍 " + report.location;

    const timeText = document.createElement("span");
    timeText.textContent = "🕒 Just reported";

    location.append(locationText, timeText);

    // View Details button
    const button = document.createElement("button");

    button.className = "details-button";
    button.dataset.item = report.title;
    button.textContent = "View Details →";

    info.append(title, description, location, button);

    card.append(imageContainer, info);

    itemsGrid.prepend(card);
}


/* 10. RESTORE REPORTS FROM LOCALSTORAGE */

const savedReports = getSavedReports();

savedReports.forEach(report => {
    if (report.reviewStatus === "approved") {
        displayReport(report);
    }
});


/* 11. REPORT ITEM FORM */


function openReportForm(itemStatus) {

    const modal = document.createElement("div");

    modal.className = "findit-modal";

    modal.innerHTML = `
        <div class="modal-content report-modal">

            <button class="modal-close" aria-label="Close">&times;</button>

            <h2>Report ${itemStatus} Item</h2>

            <p>Provide the details of the item below.</p>

            <form id="reportForm">

                <label for="itemName">Item Name</label>

                <input
                    type="text"
                    id="itemName"
                    placeholder="Example: Black Backpack"
                    required
                >

                <label for="itemCategory">Category</label>

                <select id="itemCategory" required>
                    <option value="">Select category</option>
                    <option value="electronics">Electronics</option>
                    <option value="bags">Bags</option>
                    <option value="accessories">Accessories</option>
                    <option value="documents">Documents</option>
                    <option value="other">Other</option>
                </select>

                <label for="itemDescription">Description</label>

                <textarea
                    id="itemDescription"
                    placeholder="Describe the item..."
                    required
                ></textarea>

                <label for="itemLocation">Location</label>

                <input
                    type="text"
                    id="itemLocation"
                    placeholder="Where was it lost or found?"
                    required
                >

                <label for="itemImage">Image (optional)</label>

                <input
                    type="file"
                    id="itemImage"
                    accept="image/*"
                >

                <button type="submit" class="btn btn-primary">
                    Submit Report
                </button>

            </form>

        </div>
    `;

    document.body.appendChild(modal);

    modal.querySelector(".modal-close").addEventListener("click", () => {
        modal.remove();
    });

    modal.addEventListener("click", event => {
        if (event.target === modal) {
            modal.remove();
        }
    });

    const form = modal.querySelector("#reportForm");

    form.addEventListener("submit", event => {

        event.preventDefault();

        const title =
            modal.querySelector("#itemName").value.trim();

        const category =
            modal.querySelector("#itemCategory").value;

        const description =
            modal.querySelector("#itemDescription").value.trim();

        const location =
            modal.querySelector("#itemLocation").value.trim();

        const imageInput =
            modal.querySelector("#itemImage");

        const imageFile = imageInput.files[0];

        if (!title || !category || !description || !location) {
            alert("Please complete all required fields.");
            return;
        }

        const report = {
            id: Date.now(),
            title,
            category,
            description,
            location,
            status: itemStatus,
            image: ""
        };

        if (imageFile) {

            if (!imageFile.type.startsWith("image/")) {
                alert("Please select a valid image.");
                return;
            }

            if (imageFile.size > 2 * 1024 * 1024) {
                alert("Please choose an image smaller than 2 MB.");
                return;
            }

            const reader = new FileReader();

                reader.onload = () => {
            report.image = reader.result;
            saveReport(report, itemStatus);
            modal.remove();
        };

            reader.onerror = () => {
                alert("Could not read the selected image.");
            };

            reader.readAsDataURL(imageFile);

            } else {
            saveReport(report, itemStatus);
            modal.remove();
        }
    });
}


/* 12. SAVE REPORT */


function saveReport(formData, itemStatus) {
    const report = {
        id: Date.now(),
        title: formData.title,
        category: formData.category,
        description: formData.description,
        location: formData.location,
        status: itemStatus,
        reviewStatus: "pending",
        image: formData.image || ""
    };

    const reports = getSavedReports();

    reports.push(report);

    localStorage.setItem("findit-reports", JSON.stringify(reports));

    alert("Your report has been submitted successfully. It is now waiting for administrator approval.");

    return report;
}



/* 13. REPORT BUTTON EVENTS */

if (reportLostBtn) {

    reportLostBtn.addEventListener("click", () => {
        openReportForm("lost");
    });
}

if (reportFoundBtn) {

    reportFoundBtn.addEventListener("click", () => {
        openReportForm("found");
    });
}


/* 14. INITIAL FILTER */

filterItems();
