// === Module: Enforcement Workflow (Edit VN Case) ===
// Runs on the V8 WorkflowEngine.js

const EnforcementWorkflow = (() => {

    function start(vnNumber) {
        WorkflowEngine.init({
            steps: ["enforcementForm"],
            loadStep: {
                0: () => loadEnforcementForm(vnNumber)
            },
            onSubmit: () => submitCase(),
            showConfirmationStep: false // No confirmation, closes immediately after save
        });
    }

    function loadEnforcementForm(vnNumber) {
        const url = `/Enforcement/LoadEnforcementCaseForm?mode=edit&vnNumber=${encodeURIComponent(vnNumber)}`;

        fetch(url)
            .then(res => res.text())
            .then(html => {
                document.getElementById("workflow-step-0-content").innerHTML = html;
            })
            .catch(err => {
                console.error("Error loading VN form:", err);
                alert("Could not load enforcement case.");
            });
    }

    function submitCase() {
        const form = document.getElementById("vnForm");
        if (!form) return;

        const formData = new FormData(form);

        fetch("/Enforcement/SubmitEnforcementCase", {
            method: "POST",
            body: formData
        })
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    WorkflowEngine.handleSuccess();
                    if (typeof handleSearchInput === "function") {
                        handleSearchInput(); // refresh results
                    }
                } else {
                    alert("Failed to save enforcement case.");
                }
            })
            .catch(err => {
                console.error("Error submitting enforcement case:", err);
                alert("An error occurred while saving.");
            });
    }

    return { start };
})();
