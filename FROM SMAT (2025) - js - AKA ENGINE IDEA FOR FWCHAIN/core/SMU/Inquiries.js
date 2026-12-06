// === Module: Inquiries Page (Search & List Rendering) ===
const Inquiries = (() => {
    const input = document.getElementById("inquirySearchBox");
    const container = document.getElementById("inquiryResultsContainer");

    document.addEventListener("DOMContentLoaded", () => {
        if (input) {
            input.addEventListener("input", debounce(handleSearch, 300));
        }
    });

    function handleSearch() {
        if (!input || !container) return; 

        const query = input.value.trim();
        if (query.length < 2) {
            container.innerHTML = `
            <tr>
                <td colspan="4" class="text-muted fst-italic">
                    Enter at least 2 characters to search...
                </td>
            </tr>`;
            return;
        }

        fetch(`/SMU/GetInquiries?query=${encodeURIComponent(query)}`)
            .then(res => res.json())
            .then(renderResults)
            .catch(err => {
                console.error("Error loading inquiries:", err);
                container.innerHTML = `
                <tr>
                    <td colspan="4" class="text-danger">
                        Search failed.
                    </td>
                </tr>`;
            });
    }

    function renderResults(data) {
        if (!data.length) {
            container.innerHTML = `
                <tr>
                    <td colspan="4" class="text-danger fst-italic">
                        No inquiries found.
                    </td>
                </tr>`;
            return;
        }

        container.innerHTML = data.map(entry => `
            <tr>
                <td>${entry.sourceID}</td>
                <td>${entry.sourceName ?? "-"}</td>
                <td>${entry.inspectionDate?.split("T")[0] ?? "-"}</td>
                <td>
                    <button class="btn btn-sm btn-outline-primary"
                        onclick="InquiriesWorkflow.start(${entry.inquiryID})">
                        View
                    </button>
                </td>
            </tr>
        `).join("");
    }

    function refresh() {
        handleSearch(); 
    }

    function debounce(func, delay) {
        let timeout;
        return function (...args) {
            clearTimeout(timeout);
            timeout = setTimeout(() => func.apply(this, args), delay);
        };
    }

    return { refresh };
})();
