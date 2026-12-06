// === Module: Enforcement Page (Search & Results Only) ===

document.addEventListener("DOMContentLoaded", function () {
    const searchInput = document.getElementById("enforcementSearchInput");

    if (searchInput) {
        searchInput.addEventListener("input", debounce(handleSearchInput, 300));
    }
});

function handleSearchInput() {
    const query = document.getElementById("enforcementSearchInput").value.trim();

    if (query.length < 2) {
        document.getElementById("enforcementResultsContainer").innerHTML =
            `<div class="text-muted fst-italic">Enter at least 2 characters to search...</div>`;
        return;
    }

    fetch(`/Enforcement/SearchEnforcementCases?query=${encodeURIComponent(query)}`)
        .then(res => res.json())
        .then(data => renderResults(data))
        .catch(err => console.error("Error searching enforcement cases:", err));
}

function renderResults(data) {
    const container = document.getElementById("enforcementResultsContainer");

    if (!data.length) {
        container.innerHTML =
            `<div class="text-danger fst-italic">No matching enforcement cases found.</div>`;
        return;
    }

    let html = `<div class="list-group">`;

    data.forEach(vn => {
        html += `
            <button class="list-group-item list-group-item-action"
                    onclick="EnforcementWorkflow.start('${vn.vnNumber}')">
                <div class="d-flex justify-content-between align-items-center">
                    <div>
                        <strong>VN ${vn.vnNumber}</strong> — ${vn.sourceName || "(Unnamed Source)"}
                        <div class="small text-muted">
                            ${vn.sourceID} | ${vn.city || "N/A"}, ${vn.county || "N/A"}
                        </div>
                    </div>
                    <div>
                        ${vn.day0 ? `<span class="badge bg-secondary">${vn.day0.split("T")[0]}</span>` : ""}
                        ${vn.ej ? `<span class="badge bg-warning text-dark">EJ</span>` : ""}
                    </div>
                </div>
            </button>`;
    });

    html += `</div>`;
    container.innerHTML = html;
}


// === Simple debounce utility ===
function debounce(func, delay) {
    let timeout;
    return function () {
        clearTimeout(timeout);
        timeout = setTimeout(func, delay);
    };
}
