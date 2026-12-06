// === Module: Inquiries Workflow (Archive Inquiry) ===
// Runs on the V8 WorkflowEngine.js

const InquiriesWorkflow = (() => {

    function start(id) {
        WorkflowEngine.init({
            steps: ["inquiryDetails"],
            loadStep: {
                0: () => loadInquiryDetails(id)
            },
            onSubmit: () => archiveInquiry(id),
            showConfirmationStep: false 
        });
    }

    function loadInquiryDetails(id) {
        const url = `/SMU/LoadInquiryDetails?id=${id}`;

        fetch(url)
            .then(res => {
                if (!res.ok) throw new Error("Failed to load form");
                return res.text();
            })
            .then(html => {
                document.getElementById("workflow-step-0-content").innerHTML = html;

                const archiveBtn = document.getElementById("archiveInquiryBtn");
                if (archiveBtn) {
                    archiveBtn.addEventListener("click", () => archiveInquiry(id));
                }
            })
            .catch(err => {
                console.error("Error loading inquiry modal:", err);
                alert("Could not load inquiry.");
            });
    }

    function archiveInquiry(id) {
        if (!confirm("Archive this inquiry?")) return;

        const token = document.querySelector('#inquiryFlowForm input[name="__RequestVerificationToken"]')?.value;

        fetch(`/SMU/ArchiveInquiry?id=${id}`, {
            method: "POST",
            headers: {
                "RequestVerificationToken": token
            }
        })
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    WorkflowEngine.handleSuccess();
                    if (typeof Inquiries !== "undefined" && typeof Inquiries.refresh === "function") {
                        Inquiries.refresh(); 
                    }
                } else {
                    alert("Failed to archive inquiry.");
                }
            })
            .catch(err => {
                console.error("Archive failed:", err);
                alert("Error archiving inquiry.");
            });
    }

    return { start };
})();
