// === Module: Enforcement Action Workflow (Add Action) ===
// Runs on the V8 WorkflowEngine.js

const EnforcementActionWorkflow = (() => {

    // Bind Add Action Buttons
    document.addEventListener("click", function (e) {
        const btn = e.target.closest("#addActionBtn");
        if (btn) {
            const vn = btn.getAttribute("data-vn");
            start(vn);
        }
    });

    function start(vnNumber) {
        WorkflowEngine.init({
            steps: ["addActionForm"],
            loadStep: {
                0: () => loadActionForm(vnNumber)
            },
            onSubmit: () => submitAction(vnNumber),
            showConfirmationStep: false // closes immediately after save
        });
    }

    function loadActionForm(vnNumber) {
        fetch(`/Enforcement/LoadEnforcementActionForm?vnNumber=${encodeURIComponent(vnNumber)}`)
            .then(res => res.text())
            .then(html => {
                document.getElementById("workflow-step-0-content").innerHTML = html;
            })
            .catch(err => {
                console.error("Failed to load action form:", err);
                alert("Could not load action form.");
            });
    }

    function submitAction(vnNumber) {
        const form = document.getElementById("actionForm");
        if (!form) return;

        const formData = new FormData(form);

        fetch("/Enforcement/SubmitEnforcementAction", {
            method: "POST",
            body: formData
        })
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    WorkflowEngine.handleSuccess();
                    if (typeof EnforcementWorkflow !== "undefined" &&
                        typeof EnforcementWorkflow.start === "function") {
                        EnforcementWorkflow.start(vnNumber); 
                    }
                } else {
                    alert("Failed to save action.");
                }
            })
            .catch(err => {
                console.error("Error submitting action:", err);
                alert("Error saving action.");
            });
    }

    return { start };
})();
