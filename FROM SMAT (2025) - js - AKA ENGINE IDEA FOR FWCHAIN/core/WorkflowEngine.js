// === SMAT Workflow Engine (V8) ===
// Author: J. Carlos Garcia (Supercharged Edition)

const WorkflowEngine = (() => {
    let config = {};
    let currentStep = 0;
    let isFullscreen = false;

    // === 1) Init Engine ===
    function init(userConfig) {
        resetState();

        config = {
            steps: [],
            loadStep: {},        // e.g., {0: fn, 1: fn}
            onStepLoad: null,    // optional hook per step
            onSubmit: null,      // final submission
            showConfirmationStep: false,
            ...userConfig
        };

        buildSteps();
        buildProgressDots();
        updateButtons();
        showStep(0);

        setupMacButtons();
        showModal();
    }

    // === 2) Build Dynamic Steps ===
    function buildSteps() {
        const container = document.getElementById("workflow-steps-container");
        container.innerHTML = "";

        config.steps.forEach((stepName, index) => {
            const stepDiv = document.createElement("div");
            stepDiv.className = "step-panel d-none";
            stepDiv.dataset.stepIndex = index;
            stepDiv.id = `workflow-step-${index}`;
            stepDiv.innerHTML = `<div id="workflow-step-${index}-content"></div>`;
            container.appendChild(stepDiv);

            // Load initial content if defined
            if (config.loadStep[index]) {
                config.loadStep[index]();
            }
        });

        // Confirmation Step (Optional)
        if (config.showConfirmationStep) {
            const confirmDiv = document.createElement("div");
            confirmDiv.className = "step-panel d-none text-center";
            confirmDiv.dataset.stepIndex = config.steps.length;
            confirmDiv.id = `workflow-step-confirmation`;
            confirmDiv.innerHTML = `
                <h3 id="confirmationTitle">Success!</h3>
                <p id="confirmationMessage">Your submission has been received.</p>
            `;
            container.appendChild(confirmDiv);
        }
    }

    // === 3) Build Progress Dots ===
    function buildProgressDots() {
        const progressContainer = document.getElementById("workflow-progress");
        progressContainer.innerHTML = "";

        const totalSteps = config.steps.length + (config.showConfirmationStep ? 1 : 0);
        if (totalSteps <= 1) {
            progressContainer.classList.add("d-none");
            return;
        }

        progressContainer.classList.remove("d-none");

        for (let i = 0; i < totalSteps; i++) {
            const dot = document.createElement("span");
            dot.className = "progress-dot";
            dot.id = `workflow-dot-${i}`;
            progressContainer.appendChild(dot);
        }
    }

    // === 4) Show Step ===
    function showStep(stepIndex) {
        const panels = document.querySelectorAll(".step-panel");
        panels.forEach(p => p.classList.add("d-none"));

        const activePanel = document.querySelector(`[data-step-index="${stepIndex}"]`) ||
            document.getElementById(`workflow-step-${stepIndex}`) ||
            document.getElementById(`workflow-step-confirmation`);
        if (activePanel) activePanel.classList.remove("d-none");

        currentStep = stepIndex;
        highlightDot(stepIndex);
        updateButtons();

        if (config.onStepLoad) config.onStepLoad(stepIndex);
    }

    function highlightDot(stepIndex) {
        document.querySelectorAll(".progress-dot").forEach(dot => dot.classList.remove("active"));
        const activeDot = document.getElementById(`workflow-dot-${stepIndex}`);
        if (activeDot) activeDot.classList.add("active");
    }

    // === 5) Button Handling ===
    function updateButtons() {
        const prevBtn = document.querySelector('[data-role="prev"]');
        const nextBtn = document.querySelector('[data-role="next"]');
        const submitBtn = document.querySelector('[data-role="submit"]');

        const lastStep = config.steps.length - 1;
        const isConfirmationStep = config.showConfirmationStep && currentStep === config.steps.length;

        // Reset visibility
        prevBtn.classList.add("d-none");
        nextBtn.classList.add("d-none");
        submitBtn.classList.add("d-none");

        if (isConfirmationStep) {
            return; // No buttons on confirmation
        }

        if (config.steps.length === 1) {
            submitBtn.classList.remove("d-none");
            return;
        }

        if (currentStep === 0) {
            nextBtn.textContent = "Next";
            nextBtn.classList.remove("d-none");
        } else if (currentStep < lastStep) {
            prevBtn.classList.remove("d-none");
            nextBtn.textContent = "Next";
            nextBtn.classList.remove("d-none");
        } else if (currentStep === lastStep) {
            prevBtn.classList.remove("d-none");
            submitBtn.classList.remove("d-none");
        }
    }

    // === 6) Navigation ===
    function goNext() {
        if (currentStep < config.steps.length - 1) {
            showStep(currentStep + 1);
        } else if (currentStep === config.steps.length - 1 && typeof config.onSubmit === "function") {
            config.onSubmit();
        }
    }

    function goPrevious() {
        if (currentStep > 0) showStep(currentStep - 1);
    }

    // === 7) Handle Successful Submission ===
    function handleSuccess(title = "Success!", message = "Your submission has been received.") {
        if (!config.showConfirmationStep) {
            closeModal();
            return;
        }

        document.getElementById("confirmationTitle").textContent = title;
        document.getElementById("confirmationMessage").innerHTML = message;
        showStep(config.steps.length);

        setTimeout(() => closeModal(), 3000);
    }

    // === 8) Modal Controls ===
    function showModal() {
        const modalElement = document.getElementById("workflowModal");
        const modal = new bootstrap.Modal(modalElement, { backdrop: 'static' });
        modal.show();
    }


    function closeModal() {
        const modalEl = document.getElementById("workflowModal");
        const modal = bootstrap.Modal.getInstance(modalEl);
        if (modal) modal.hide();
        resetState();
    }

    function resetState() {
        currentStep = 0;

        const stepsContainer = document.getElementById("workflow-steps-container");
        const freshSteps = stepsContainer.cloneNode(false); 
        stepsContainer.replaceWith(freshSteps);

        const progressContainer = document.getElementById("workflow-progress");
        const freshProgress = progressContainer.cloneNode(false);
        progressContainer.replaceWith(freshProgress);

        document.getElementById("workflow-steps-container").innerHTML = "";
        document.getElementById("workflow-progress").innerHTML = "";
    }

    function setupMacButtons() {
        const modalElement = document.getElementById("workflowModal");
        const modalDialog = modalElement.querySelector(".modal-dialog");
        const dock = document.getElementById("modalDock");

        const nextBtn = document.querySelector('[data-role="next"]');
        const prevBtn = document.querySelector('[data-role="prev"]');
        const submitBtn = document.querySelector('[data-role="submit"]');

        nextBtn.replaceWith(nextBtn.cloneNode(true));
        prevBtn.replaceWith(prevBtn.cloneNode(true));
        submitBtn.replaceWith(submitBtn.cloneNode(true));

        const freshNextBtn = document.querySelector('[data-role="next"]');
        const freshPrevBtn = document.querySelector('[data-role="prev"]');
        const freshSubmitBtn = document.querySelector('[data-role="submit"]');

        // === Modal Control Buttons ===
        document.querySelector('[data-role="close"]')?.addEventListener("click", closeModal);

        document.querySelector('[data-role="minimize"]')?.addEventListener("click", () => {
            const modal = bootstrap.Modal.getInstance(modalElement);
            if (modal) modal.hide();
            if (dock) dock.classList.remove("d-none");
        });

        document.querySelector('[data-role="fullscreen"]')?.addEventListener("click", () => {
            isFullscreen = !isFullscreen;
            modalDialog.classList.toggle("modal-fullscreen", isFullscreen);
        });

        document.getElementById("restoreModalBtn")?.addEventListener("click", () => {
            const modal = new bootstrap.Modal(modalElement);
            modal.show();
            if (dock) dock.classList.add("d-none");
        });

        // === Navigation Buttons ===
        freshNextBtn.addEventListener("click", goNext);
        freshPrevBtn.addEventListener("click", goPrevious);
        freshSubmitBtn.addEventListener("click", () => {
            if (typeof config.onSubmit === "function") config.onSubmit();
        });
    }


    return {
        init,
        handleSuccess,
        closeModal
    };
})();
