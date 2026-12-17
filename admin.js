
/* 1. SELECT HTML ELEMENTS */

const totalReports = document.querySelector("#totalReports");
const lostReports = document.querySelector("#lostReports");
const foundReports = document.querySelector("#foundReports");
const pendingReports = document.querySelector("#pendingReports");

const reportsTableBody =
    document.querySelector("#reportsTableBody");

const noReports = document.querySelector("#noReports");

const adminSearch = document.querySelector("#adminSearch");
const adminStatusFilter =
    document.querySelector("#adminStatusFilter");

const adminTypeFilter =
    document.querySelector("#adminTypeFilter");

const refreshButton =
    document.querySelector("#refreshReports");

const currentDate =
    document.querySelector("#currentDate");


/* 2. LOAD REPORTS FROM LOCALSTORAGE */

function getReports() {

    try {

        const reports = JSON.parse(
            localStorage.getItem("findit-reports")
        );

        return Array.isArray(reports) ? reports : [];

    } catch (error) {

        return [];
    }
}


/* 3. SAVE REPORTS*/

function saveReports(reports) {

    try {

        localStorage.setItem(
            "findit-reports",
            JSON.stringify(reports)
        );

        return true;

    } catch (error) {

        alert("Unable to save changes in browser storage.");

        return false;
    }
}


/* 4. UPDATE DASHBOARD STATISTICS */

function updateStatistics(reports) {

    const total = reports.length;

    const lost = reports.filter(report =>
        report.status === "lost"
    ).length;

    const found = reports.filter(report =>
        report.status === "found"
    ).length;

    const pending = reports.filter(report =>
        !report.reviewStatus ||
        report.reviewStatus === "pending"
    ).length;

    totalReports.textContent = total;
    lostReports.textContent = lost;
    foundReports.textContent = found;
    pendingReports.textContent = pending;
}


/* 5. CREATE TABLE CELL */

function createCell(text, className = "") {

    const cell = document.createElement("td");

    cell.textContent = text;

    if (className) {
        cell.className = className;
    }

    return cell;
}


/* 6. DISPLAY REPORTS */

function displayReports() {

    const reports = getReports();

    reportsTableBody.innerHTML = "";

    updateStatistics(reports);

    const searchValue =
        adminSearch.value.toLowerCase().trim();

    const selectedReviewStatus =
        adminStatusFilter.value;

    const selectedType =
        adminTypeFilter.value;

    const filteredReports = reports.filter(report => {

        const reviewStatus =
            report.reviewStatus || "pending";

        const matchesSearch =
            report.title.toLowerCase().includes(searchValue) ||
            report.description.toLowerCase().includes(searchValue) ||
            report.location.toLowerCase().includes(searchValue);

        const matchesReviewStatus =
            selectedReviewStatus === "all" ||
            reviewStatus === selectedReviewStatus;

        const matchesType =
            selectedType === "all" ||
            report.status === selectedType;

        return matchesSearch &&
            matchesReviewStatus &&
            matchesType;
    });

    filteredReports.forEach(report => {

        const row = document.createElement("tr");

        /* ITEM NAME */

        const itemCell = createCell(
            report.title,
            "report-item-name"
        );

        /* CATEGORY */

        const categoryCell = createCell(
            report.category
        );

        /* LOST OR FOUND */

        const typeCell = document.createElement("td");

        const typeBadge = document.createElement("span");

        typeBadge.className =
            "report-type " + report.status;

        typeBadge.textContent = report.status;

        typeCell.appendChild(typeBadge);

        /* LOCATION */

        const locationCell = createCell(
            report.location
        );

        /* REVIEW STATUS */

        const reviewCell = document.createElement("td");

        const reviewBadge = document.createElement("span");

        const reviewStatus =
            report.reviewStatus || "pending";

        reviewBadge.className =
            "review-status " + reviewStatus;

        reviewBadge.textContent = reviewStatus;

        reviewCell.appendChild(reviewBadge);

        /* ACTIONS */

        const actionCell = document.createElement("td");

        const actionContainer = document.createElement("div");

        actionContainer.className = "action-buttons";

        if (reviewStatus === "pending") {

            const approveButton =
                createActionButton("Approve", "approve-btn", "approve");

            const rejectButton =
                createActionButton("Reject", "reject-btn", "reject");

            actionContainer.append(
                approveButton,
                rejectButton
            );

        } else {

            const resetButton =
                createActionButton("Reset", "approve-btn", "reset");

            actionContainer.appendChild(resetButton);
        }

        const deleteButton =
            createActionButton("Delete", "delete-btn", "delete");

        actionContainer.appendChild(deleteButton);

        actionCell.appendChild(actionContainer);

        /* ADD CELLS TO ROW */

        row.append(
            itemCell,
            categoryCell,
            typeCell,
            locationCell,
            reviewCell,
            actionCell
        );

        row.dataset.reportId = report.id;

        reportsTableBody.appendChild(row);
    });

    noReports.style.display =
        filteredReports.length === 0 ? "block" : "none";
}


/* 7. CREATE ACTION BUTTONS */

function createActionButton(label, className, action) {

    const button = document.createElement("button");

    button.textContent = label;

    button.className = className;

    button.dataset.action = action;

    return button;
}


/* 8. HANDLE ADMIN ACTIONS */

reportsTableBody.addEventListener("click", event => {

    const button = event.target.closest("button");

    if (!button) return;

    const action = button.dataset.action;

    const row = button.closest("tr");

    const reportId = row.dataset.reportId;

    const reports = getReports();

    const report = reports.find(item =>
        String(item.id) === reportId
    );

    if (!report) return;

    /* APPROVE REPORT */

    if (action === "approve") {

        const confirmed = confirm(
            "Are you sure you want to approve this report?"
        );

        if (!confirmed) return;

        report.reviewStatus = "approved";
    }

    /* REJECT REPORT */

    else if (action === "reject") {

        const confirmed = confirm(
            "Are you sure you want to reject this report?"
        );

        if (!confirmed) return;

        report.reviewStatus = "rejected";
    }

    /* RESET REPORT */

    else if (action === "reset") {

        const confirmed = confirm(
            "Return this report to pending review?"
        );

        if (!confirmed) return;

        report.reviewStatus = "pending";
    }

    /* DELETE REPORT */

    else if (action === "delete") {

        const confirmed = confirm(
            "Are you sure you want to permanently delete this report?"
        );

        if (!confirmed) return;

        const updatedReports = reports.filter(item =>
            String(item.id) !== reportId
        );

        if (saveReports(updatedReports)) {
            displayReports();
        }

        return;
    }

    if (saveReports(reports)) {
        displayReports();
    }
});


/* 9. SEARCH AND FILTER EVENTS */

adminSearch.addEventListener("input", displayReports);

adminStatusFilter.addEventListener(
    "change",
    displayReports
);

adminTypeFilter.addEventListener(
    "change",
    displayReports
);


/* 10. REFRESH DASHBOARD */

refreshButton.addEventListener("click", () => {

    displayReports();

});


/* 11. DISPLAY CURRENT DATE */

const today = new Date();

currentDate.textContent = today.toLocaleDateString(
    "en-US",
    {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    }
);


/* 12. INITIALIZE DASHBOARD */

displayReports();
