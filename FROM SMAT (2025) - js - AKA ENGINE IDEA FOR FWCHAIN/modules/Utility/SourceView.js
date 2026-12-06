// === Module: SourceView Page (Search & Results Only) ===

document.addEventListener("DOMContentLoaded", function () {
    const searchBox = document.getElementById("permitSearchBox");
    const container = document.getElementById("permitResultsContainer");

    searchBox.addEventListener("input", debounce(function () {
        const query = searchBox.value.trim();
        if (query.length < 2) {
            container.innerHTML = `<div class="text-muted fst-italic">Enter at least 2 characters to search...</div>`;
            return;
        }

        fetch(`/SourceView/SearchSources?query=${encodeURIComponent(query)}`)
            .then(res => res.json())
            .then(data => renderResults(data))
            .catch(err => {
                console.error("Search failed:", err);
                container.innerHTML = `<div class="text-danger">Search failed. Try again.</div>`;
            });
    }, 300));

    function renderResults(data) {
        const container = document.getElementById("permitResultsContainer");

        if (!data.length) {
            container.innerHTML = `<tr><td colspan="8" class="text-danger fst-italic">No sources found.</td></tr>`;
            return;
        }

        let html = "";

        data.forEach(src => {
            html += `
                <tr class="source-row" data-sourceid="${src.sourceID}" style="cursor:pointer;">
                    <td>${src.sourceID}</td>
                    <td>${src.name}</td>
                    <td>${src.city ?? "-"}, ${src.county ?? "-"}</td>
                    <td>${src.permitProgram ?? "-"}</td>
                    <td>${src.permitExpires ? src.permitExpires.split("T")[0] : "-"}</td>
                    <td>
                        <span class="badge bg-${src.sourceMajor ? "danger" : src.syntheticMinor ? "info text-dark" : "secondary"}">
                            ${src.sourceMajor ? "Major" : src.syntheticMinor ? "Synthetic Minor" : "Minor"}
                        </span>
                    </td>
                    <td>
                        ${src.ej ? '<span class="badge bg-warning text-dark">EJ</span>' : ""}
                    </td>
                    <td>
                        <a href="/SourceView/EditSource/${src.sourceID}" class="btn btn-sm btn-outline-primary">Edit</a>
                    </td>
                </tr>`;
        });

        container.innerHTML = html;

        document.querySelectorAll(".source-row").forEach(row => {
            row.addEventListener("click", function (e) {
                const id = this.getAttribute("data-sourceid");
                SourceViewWorkflow.start(id);
            });

        });

    }

    function debounce(fn, delay) {
        let timeout;
        return function () {
            clearTimeout(timeout);
            timeout = setTimeout(fn, delay);
        };
    }
});
