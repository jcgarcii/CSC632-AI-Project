// === Archive Page Logic (SMAT v1.1-compatible) ===

const Archive = (() => {
    const input = document.getElementById("archiveSearchBox");
    const container = document.getElementById("archiveResultsContainer");

    document.addEventListener("DOMContentLoaded", () => {
        if (input) input.addEventListener("input", debounce(handleSearch, 300));
        loadDefaultPending();
    });

    function handleSearch() {
        const query = input?.value.trim();
        if (!query || query.length < 3) {
            container.innerHTML = `
                <tr>
                    <td colspan="6" class="text-muted fst-italic">Enter at least 3 characters to search...</td>
                </tr>`;
            return;
        }

        fetch(`/SMU/SearchArchive?query=${encodeURIComponent(query)}`)
            .then(res => res.json())
            .then(renderResults)
            .catch(err => {
                console.error("Search error:", err);
                container.innerHTML = `<tr><td colspan="6" class="text-danger">Search failed.</td></tr>`;
            });
    }

    function loadDefaultPending() {
        fetch("/SMU/GetPendingArchive")
            .then(res => res.json())
            .then(renderResults)
            .catch(err => {
                console.error("Load error:", err);
                container.innerHTML = `<tr><td colspan="6" class="text-danger">Failed to load entries.</td></tr>`;
            });
    }

    function renderResults(data) {
        if (!data || data.length === 0) {
            container.innerHTML = `<tr><td colspan="6" class="text-muted fst-italic">No results found.</td></tr>`;
            return;
        }

        container.innerHTML = data.map(entry => `
            <tr data-id="${entry.archiveID}">
                <td>
                    <strong>${entry.sourceName}</strong><br/>
                    <span class="text-muted small">${entry.sourceID}</span>
                </td>
                <td>${formatDate(entry.testDate)}</td>
                <td>${entry.consultant || "(Unassigned)"}</td>
                <td><span class="badge bg-secondary">${entry.status}</span></td>
                <td>${formatDate(entry.finalReportRecieved)}</td>
                <td>
                    ${entry.status === "Pending" ? `<button class="btn btn-sm btn-outline-primary" onclick="ArchiveWorkflow.start(${entry.archiveID})">
                        <i class="fas fa-edit me-1"></i>Edit
                    </button>` : ""}
                </td>
            </tr>
        `).join("");
    }

    function formatDate(dateStr) {
        if (!dateStr) return "-";
        const date = new Date(dateStr);
        return date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
    }

    function debounce(fn, delay) {
        let timeout;
        return function (...args) {
            clearTimeout(timeout);
            timeout = setTimeout(() => fn.apply(this, args), delay);
        };
    }

    function refresh() {
        if (input?.value.trim().length >= 3) {
            handleSearch();
        } else {
            loadDefaultPending();
        }
    }

    return { refresh };
})();