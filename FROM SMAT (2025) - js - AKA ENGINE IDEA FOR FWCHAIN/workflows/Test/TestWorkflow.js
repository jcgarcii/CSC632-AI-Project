// === Module: Test Workflow (Inquiry, Request, Protocol) ===
// Runs on WorkflowEngine.js

const TestWorkflow = (() => {
    const controllerMap = {
        inquiry: "Inquiries",
        request: "Requests",
        protocol: "Protocols"
    };

    // === Public Entry Point ===
    function start(type) {
        const controller = controllerMap[type];

        document.querySelectorAll("[id^='workflow-step-']").forEach(step => {
            step.innerHTML = "";
        });

        WorkflowEngine.init({
            steps: ["sourcePicker", "form"],
            loadStep: {
                0: () => loadSourcePickerPartial(type, controller),
                1: () => loadSubmissionForm(type, controller)
            },
            onSubmit: () => submitForm(type),
            showConfirmationStep: true
        });
    }

    // === Step 0: Load Source Picker ===
    function loadSourcePickerPartial(type, controller) {
        fetch(`/${controller}/LoadSourcePickerPartial`)
            .then(res => res.text())
            .then(html => {
                document.getElementById("workflow-step-0-content").innerHTML = html;
                setupSourcePickerEvents(type, controller);
            })
            .catch(err => console.error("Failed to load source picker:", err));
    }

    function setupSourcePickerEvents(type, controller) {
        const input = document.getElementById("sourceSearchInput");
        const suggestions = document.getElementById("searchSuggestions");
        const fullTable = document.getElementById("fullSourceTableContainer");

        let allSources = Array.from(document.querySelectorAll("#sourceModalTable tbody tr")).map(row => ({
            sourceId: row.getAttribute("data-source-id"),
            name: row.children[1]?.textContent.trim(),
            address: row.children[2]?.textContent.trim()
        }));

        input?.addEventListener("input", () => {
            const query = input.value.toLowerCase();
            const matches = allSources
                .filter(s => s.sourceId.toLowerCase().includes(query) || s.name.toLowerCase().includes(query))
                .slice(0, 10);

            if (matches.length) {
                fullTable?.classList.add("d-none");
                suggestions.innerHTML = "";
                matches.forEach(source => {
                    const btn = document.createElement("button");
                    btn.className = "list-group-item list-group-item-action";
                    btn.innerHTML = `<strong>${source.sourceId}</strong> (${source.name}) - ${source.address}`;
                    btn.addEventListener("click", () => {
                        loadSubmissionForm(type, controller, source);
                    });
                    suggestions.appendChild(btn);
                });
            } else {
                suggestions.innerHTML = `<div class="list-group-item text-muted fst-italic">No Source Found.</div>`;
            }
        });
    }

    // === Step 1: Load Submission Form ===
    function loadSubmissionForm(type, controller, source = null) {
        if (!source) {
            console.error("No source provided to loadSubmissionForm.");
            return;
        }

        const url = `/${controller}/Load${capitalize(type)}Partial?sourceId=${source.sourceId}&sourceName=${source.name}&sourceAddress=${source.address}`;
        const stepContainer = document.getElementById("workflow-step-1-content");

        stepContainer.innerHTML = "";

        fetch(url)
            .then(res => res.text())
            .then(html => {
                stepContainer.innerHTML = html;

                const form = document.getElementById(`${type}Form`);
                if (form) {
                    const cleanForm = form.cloneNode(true);
                    form.replaceWith(cleanForm);
                }

                setupFormHandler(type);
                setupRuleDragDrop(type);
                setupRuleSearch(type);
                setupPollutantChipSelector(type);
            })
            .catch(err => console.error(`Failed to load ${type} form:`, err));
    }

    // === Step 1: Form Submission ===
    function setupFormHandler(type) {
        const form = document.getElementById(`${type}Form`);
        if (!form) return;

        form.onsubmit = null;

        form.addEventListener("submit", e => {
            e.preventDefault();
            submitForm(type);
        }, { once: true }); 
    }


    function submitForm(type) {
        const form = document.getElementById(`${type}Form`);
        if (!form) return;

        const submitBtn = document.getElementById("nextStepButton");
        if (submitBtn) submitBtn.disabled = true; 

        const formData = new FormData(form);

        fetch(form.action, {
            method: "POST",
            body: formData
        })
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    WorkflowEngine.handleSuccess(
                        `${capitalize(type)} Submitted Successfully!`,
                        `Thank you for submitting a ${type}.<br>Redirecting you shortly.`
                    );
                } else {
                    alert("Submission failed unexpectedly.");
                    if (submitBtn) submitBtn.disabled = false;
                }
            })
            .catch(err => {
                console.error(`${capitalize(type)} submit failed:`, err);
                alert("An error occurred during submit.");
                if (submitBtn) submitBtn.disabled = false;
            });
    }

    // === Shared Helpers ===
    function capitalize(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }

    return { start };
})();

// === Launch Buttons Binding ===
document.addEventListener("click", function (e) {
    const button = e.target.closest(".launch-submission");
    if (button) {
        const type = button.getAttribute("data-type");
        TestWorkflow.start(type);
    }
});

//** Workflow Specific Functions * /
// === Workflow Specific Functions ===
function setupRuleSearch(prefix, limit = 25) {
    const searchInput = document.getElementById(`${prefix}-ruleSearchInput`);
    const ruleItems = document.querySelectorAll(`#${prefix}-availableRules .draggable-rule`);

    if (!searchInput) return;

    ruleItems.forEach((item, index) => {
        item.style.display = index < limit ? 'inline-block' : 'none';
    });

    searchInput.addEventListener('input', () => {
        const query = searchInput.value.toLowerCase();
        let shownCount = 0;

        ruleItems.forEach(item => {
            const text = item.textContent.toLowerCase();
            if (text.includes(query)) {
                // ✅ Respect limit only if no query, otherwise show all matches
                item.style.display = (query === '' && shownCount >= limit)
                    ? 'none'
                    : 'inline-block';
                shownCount++;
            } else {
                item.style.display = 'none';
            }
        });
    });
}


// === Rule Selection ===
function setupRuleDragDrop(prefix) {
    const draggables = document.querySelectorAll(`#${prefix}-availableRules .draggable-rule`);
    const dropZone = document.getElementById(`${prefix}-selectedRules`);
    const inputContainer = document.getElementById(`${prefix}-selectedRuleInputs`);

    draggables.forEach(item => {
        item.addEventListener('dragstart', e => {
            e.dataTransfer.setData('text/plain', e.target.outerHTML);
            e.dataTransfer.setData('rule-id', e.target.dataset.ruleId);
            e.target.classList.add('dragging');
        });

        item.addEventListener('dragend', e => {
            e.target.classList.remove('dragging');
        });
    });

    dropZone.addEventListener('dragover', e => {
        e.preventDefault();
        dropZone.classList.add('border', 'border-primary');
    });

    dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('border', 'border-primary');
    });

    dropZone.addEventListener('drop', e => {
        e.preventDefault();
        dropZone.classList.remove('border', 'border-primary');

        const draggedHTML = e.dataTransfer.getData('text/plain');
        const ruleId = e.dataTransfer.getData('rule-id');

        if (!dropZone.querySelector(`[data-rule-id="${ruleId}"]`)) {
            const parser = new DOMParser();
            const newItem = parser.parseFromString(draggedHTML, 'text/html').body.firstChild;
            newItem.setAttribute('draggable', false);
            dropZone.appendChild(newItem);

            const hiddenInput = document.createElement('input');
            hiddenInput.type = 'hidden';
            hiddenInput.name = 'SelectedRuleIDs';
            hiddenInput.value = ruleId;
            hiddenInput.dataset.ruleId = ruleId;
            inputContainer.appendChild(hiddenInput);
        }
    });
}

// === Pollutant Selection ===

function setupPollutantChipSelector(prefix) {
    const input = document.getElementById(`${prefix}-pollutantInput`);
    const suggestionBox = document.getElementById(`${prefix}-pollutantSuggestions`);
    const chipContainer = document.getElementById(`${prefix}-pollutantChips`);
    const hiddenInputs = document.getElementById(`${prefix}-selectedPollutantInputs`);

    if (!input || !suggestionBox || !chipContainer || !hiddenInputs) {
        console.warn("Pollutant chip input or container not found.");
        return;
    }

    const allPollutants = Array.from(document.querySelectorAll('.pollutant-data')).map(el => ({
        PollutantID: el.dataset.id,
        Name: el.dataset.name
    }));

    const selected = new Set();

    input.addEventListener('input', () => {
        const query = input.value.toLowerCase().trim();
        suggestionBox.innerHTML = '';

        if (query.length === 0) return;

        const matches = allPollutants.filter(p =>
            p.Name.toLowerCase().includes(query) &&
            !selected.has(p.PollutantID)
        );

        if (matches.length === 0) {
            const noResult = document.createElement('div');
            noResult.className = 'list-group-item text-muted fst-italic';
            noResult.textContent = 'No matching pollutant.';
            suggestionBox.appendChild(noResult);
        } else {
            matches.slice(0, 5).forEach(p => {
                const item = document.createElement('button');
                item.className = 'list-group-item list-group-item-action';
                item.textContent = p.Name;
                item.addEventListener('click', () => {
                    addChip(p);
                    input.value = '';
                    suggestionBox.innerHTML = '';
                });
                suggestionBox.appendChild(item);
            });
        }
    });


    function addChip(pollutant) {
        if (selected.has(pollutant.PollutantID)) return;
        selected.add(pollutant.PollutantID);

        const chip = document.createElement('span');
        chip.className = 'badge bg-primary me-2 mb-2';
        chip.innerHTML = `
            ${pollutant.Name}
            <span class="ms-1" style="cursor:pointer;" aria-label="Remove">&times;</span>
        `;
        chip.querySelector('span').addEventListener('click', () => {
            chip.remove();
            hiddenInput.remove();
            selected.delete(pollutant.PollutantID);
        });

        chipContainer.appendChild(chip);

        const hiddenInput = document.createElement('input');
        hiddenInput.type = 'hidden';
        hiddenInput.name = 'SelectedPollutantIDs';
        hiddenInput.value = pollutant.PollutantID;
        hiddenInput.dataset.pollutantId = pollutant.PollutantID;
        hiddenInputs.appendChild(hiddenInput);
    }
}

