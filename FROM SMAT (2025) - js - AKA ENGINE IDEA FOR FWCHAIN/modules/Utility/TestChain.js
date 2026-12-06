// === Module: TestChain Page (Search & Results Only) ===

document.getElementById("testChainSearchInput").addEventListener("input", debounce(function () {
    const term = this.value.trim();
    if (term.length === 0) {
        document.getElementById("testChainResults").innerHTML = "";
        return;
    }

    fetch(`/TestChain/Search?term=${encodeURIComponent(term)}`)
        .then(res => res.json())
        .then(data => renderTestChainResults(data));
}, 300));

function renderTestChainResults(data) {
    const container = document.getElementById("testChainResults");
    if (!data || data.length === 0) {
        container.innerHTML = "<div>No results found.</div>";
        return;
    }

    let html = `<table class="table table-sm table-bordered">
        <thead>
            <tr><th>Source</th><th>Start</th><th>Report</th><th>View</th></tr>
        </thead><tbody>`;

    for (const row of data) {
        html += `<tr>
            <td>${row.sourceName} (${row.sourceID})</td>
            <td>${formatDate(row.startDate)}</td>
            <td>${formatDate(row.endDate)}</td>
            <td><button class="btn btn-sm btn-outline-primary"
                        onclick="TestChainWorkflow.openModal(${row.archiveID})">View</button></td>
        </tr>`;
    }

    html += `</tbody></table>`;
    container.innerHTML = html;
}

function formatDate(date) {
    if (!date) return "";
    try {
        const d = new Date(date);
        return isNaN(d) ? "" : d.toISOString().split("T")[0];
    } catch {
        return "";
    }
}

function debounce(func, wait) {
    let timeout;
    return function (...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(this, args), wait);
    };
}
