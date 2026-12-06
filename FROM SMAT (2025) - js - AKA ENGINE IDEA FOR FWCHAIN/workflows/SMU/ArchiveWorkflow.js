// === Module: Archive Workflow (Edit Modal) ===
// Runs via WorkflowEngine.js

const ArchiveWorkflow = (() => {

    function start(id) {
        WorkflowEngine.init({
            steps: ["archiveDetails"],
            loadStep: {
                0: () => loadArchiveDetails(id)
            },
            onSubmit: () => submitArchiveEdit(id),
            showConfirmationStep: false
        });
    }

    function loadArchiveDetails(id) {
        const url = `/SMU/LoadArchiveDetails?id=${id}`;

        fetch(url)
            .then(res => {
                if (!res.ok) throw new Error("Failed to load archive details");
                return res.text();
            })
            .then(html => {
                document.getElementById("workflow-step-0-content").innerHTML = html;
            })
            .catch(err => {
                console.error("Archive modal load error:", err);
                alert("Could not load archive details.");
            });
    }

    function submitArchiveEdit(id) {
        const form = document.getElementById("archiveEditForm");
        const token = form.querySelector('input[name="__RequestVerificationToken"]')?.value;

        const formData = new FormData(form);
        fetch("/SMU/SubmitArchiveEdit", {
            method: "POST",
            headers: {
                "RequestVerificationToken": token
            },
            body: formData
        })
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    WorkflowEngine.handleSuccess();
                    if (typeof Archive !== "undefined" && typeof Archive.refresh === "function") {
                        Archive.refresh();
                    }
                } else {
                    alert("Edit failed.");
                }
            })
            .catch(err => {
                console.error("Edit error:", err);
                alert("Error submitting archive edit.");
            });
    }

    return { start };
})();

