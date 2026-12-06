// === Module: SourceView Workflow (View Source Details) ===
// Runs on the V8 WorkflowEngine.js

const SourceViewWorkflow = (() => {

    function start(sourceID) {
        WorkflowEngine.init({
            steps: ["sourceDetails"],
            loadStep: {
                0: () => loadSourceDetails(sourceID)
            },
            showConfirmationStep: false,
            onSubmit: () => WorkflowEngine.closeModal()
        });
    }


    function loadSourceDetails(sourceID) {
        const url = `/SourceView/GetSourceDetails?sourceID=${encodeURIComponent(sourceID)}`;

        fetch(url)
            .then(res => res.text())
            .then(html => {
                document.getElementById("workflow-step-0-content").innerHTML = html;
            })
            .catch(err => {
                console.error("Error loading source details:", err);
                alert("Could not load source details.");
            });
    }

    return { start };
})();
