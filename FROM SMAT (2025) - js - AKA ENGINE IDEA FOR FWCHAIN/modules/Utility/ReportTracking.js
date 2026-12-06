document.addEventListener("DOMContentLoaded", function () {
    const table = document.getElementById("reportTableBody");
    const searchBox = document.getElementById("reportSearchBox");
    const rowsPerPageSelect = document.getElementById("rowsPerPageSelect");
    const nextPageBtn = document.getElementById("nextPage");
    const prevPageBtn = document.getElementById("prevPage");

    let currentPage = 1;
    let rowsPerPage = parseInt(rowsPerPageSelect.value);
    let totalPages = 1;
    let currentQuery = "";

    async function fetchReports() {
        if (!currentQuery) {
            table.innerHTML = `<tr><td colspan="9" class="text-muted fst-italic">Begin typing to search reports...</td></tr>`;
            prevPageBtn.disabled = true;
            nextPageBtn.disabled = true;
            return;
        }

        try {
            const response = await fetch(`/ReportTracking/GetReports?page=${currentPage}&pageSize=${rowsPerPage}&query=${encodeURIComponent(currentQuery)}`);
            const data = await response.json();

            totalPages = data.hasMore ? currentPage + 1 : currentPage;

            renderTable(data.reports);
            updatePaginationButtons();
        } catch (err) {
            console.error("Error loading reports:", err);
        }
    }

    searchBox.addEventListener("input", () => {
        currentQuery = searchBox.value.trim();
        currentPage = 1;
        fetchReports();
    });

    rowsPerPageSelect.addEventListener("change", () => {
        rowsPerPage = parseInt(rowsPerPageSelect.value);
        currentPage = 1;
        fetchReports();
    });

    nextPageBtn.addEventListener("click", () => {
        if (currentPage < totalPages) {
            currentPage++;
            fetchReports();
        }
    });

    prevPageBtn.addEventListener("click", () => {
        if (currentPage > 1) {
            currentPage--;
            fetchReports();
        }
    });

    function renderTable(data) {
        table.innerHTML = "";
        if (!data || data.length === 0) {
            table.innerHTML = `<tr><td colspan="9" class="text-muted fst-italic">No reports found.</td></tr>`;
            return;
        }

        data.forEach(report => {
            const row = document.createElement("tr");
            row.innerHTML = `
                <td>${report.refNum}</td>
                <td>${report.sourceID}</td>
                <td>${report.sourceName ?? "Unknown"}</td>
                <td>${report.reportType ?? ""}</td>
                <td><span class="badge bg-secondary">${report.reviewer ?? ""}</span></td>
                <td>${formatDate(report.dateRecieved)}</td>
                <td>${formatDate(report.reviewDueDate)}</td>
                <td><span class="badge ${getStatusBadgeClass(report.status)}">${report.status}</span></td>
                <td>
                    <button class="btn btn-sm btn-outline-warning edit-report" data-id="${report.refNum}">Edit</button>
                </td>
            `;
            table.appendChild(row);
        });
    }

    function formatDate(dateStr) {
        if (!dateStr) return "N/A";
        return dateStr.slice(0, 10); // assumes YYYY-MM-DDTHH:MM:SS
    }

    function updatePaginationButtons() {
        prevPageBtn.disabled = currentPage <= 1;
        nextPageBtn.disabled = totalPages <= currentPage;
    }
});

function getStatusBadgeClass(status) {
    if (!status) return "bg-secondary";

    const lower = status.toLowerCase();
    if (lower.includes("nfa")) return "bg-success";
    if (lower.includes("vn") || lower.includes("violation")) return "bg-danger";
    if (lower.match(/^[a-z]{2,3}$/)) return "bg-warning text-dark"; // assigned initials
    return "bg-info text-dark";
}
