// === Module: TestChain Workflow (View Test Chain Details) ===
// Runs on the V8 WorkflowEngine.js

const TestChainWorkflow = (() => {

    function start(id) {
        WorkflowEngine.init({
            steps: ["testChainDetails"],
            loadStep: {
                0: () => loadChainDetails(id)
            },
            showConfirmationStep: false // purely informational
        });
    }

    function loadChainDetails(id) {
        fetch(`/TestChain/GetChainDetails?id=${encodeURIComponent(id)}`)
            .then(res => res.json())
            .then(data => {
                if (!data) return;

                const html = `
                    <h5 class="mb-3">${data.sourceName}</h5>
                    <div id="archiveSummaryBlock">
                        <strong>Test Date:</strong> ${formatDate(data.archiveSummary.testDate)}<br/>
                        <strong>Report Submitted:</strong> ${formatDate(data.archiveSummary.reportSubmitted)}<br/>
                        <strong>Status:</strong> ${data.archiveSummary.status || ""}
                    </div>

                    <hr/>
                    <strong>Pollutants:</strong>
                    <ul id="pollutantList">${renderList(data.pollutants)}</ul>

                    <strong>Rules:</strong>
                    <ul id="ruleList">${renderList(data.rules)}</ul>

                    <hr/>
                    <strong>Linked Records:</strong><br/>
                    Inquiry ID: ${data.linked.inquiryId || "—"}<br/>
                    Request ID: ${data.linked.requestId || "—"}<br/>
                    Protocol ID: ${data.linked.protocolId || "—"}
                `;

                document.getElementById("workflow-step-0-content").innerHTML = html;
            })
            .catch(err => {
                console.error("Error loading TestChain details:", err);
                alert("Could not load test chain details.");
            });
    }

    function renderList(items) {
        return (items && items.length > 0)
            ? items.map(i => `<li>${i}</li>`).join("")
            : "<li>None listed</li>";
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

    return { start };
})();
