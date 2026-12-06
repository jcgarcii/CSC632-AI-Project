// === Module: Report Workflow (Add/Edit Report) ===
// Runs on the V8 WorkflowEngine.js

const ReportWorkflow = (() => {

    function start(mode, refNum = null) {
        WorkflowEngine.init({
            steps: ["reportForm"],
            loadStep: {
                0: () => loadReportForm(mode, refNum)
            },
            onSubmit: () => submitReport(),
            showConfirmationStep: false // closes immediately after save
        });
    }

    function loadReportForm(mode, refNum) {
        const url = `/ReportTracking/LoadReportForm?mode=${mode}${refNum ? `&id=${refNum}` : ""}`;

        fetch(url)
            .then(res => {
                if (!res.ok) throw new Error("Failed to load form");
                return res.text();
            })
            .then(html => {
                document.getElementById("workflow-step-0-content").innerHTML = html;
            })
            .catch(err => {
                console.error("Error loading report form:", err);
                alert("Could not load report form.");
            });
    }

    function submitReport() {
        const form = document.getElementById("reportForm");
        if (!form) return;

        const formData = new FormData(form);

        fetch("/ReportTracking/SubmitReport", {
            method: "POST",
            body: formData
        })
            .then(res => {
                if (!res.ok) throw new Error("Submission failed");
                return res.json();
            })
            .then(data => {
                if (data.success) {
                    WorkflowEngine.handleSuccess();
                    if (typeof fetchReports === "function") {
                        fetchReports(); // reload table from server
                    }
                } else {
                    alert("Failed to save report.");
                }
            })
            .catch(err => {
                console.error("Error submitting report:", err);
                alert("An error occurred while saving.");
            });
    }

    return { start };
})();

// === Bind Add and Edit Buttons on Page Load ===
document.addEventListener("DOMContentLoaded", function () {
    const addReportBtn = document.getElementById("addReportBtn");
    if (addReportBtn) {
        addReportBtn.addEventListener("click", () => ReportWorkflow.start("add"));
    }

    const table = document.getElementById("reportTableBody");
    if (table) {
        table.addEventListener("click", (e) => {
            const btn = e.target.closest(".edit-report");
            if (btn) {
                const id = btn.getAttribute("data-id");
                ReportWorkflow.start("edit", id);
            }
        });
    }
});

