// Please see documentation at https://learn.microsoft.com/aspnet/core/client-side/bundling-and-minification
// for details on configuring this project to bundle and minify static web assets.

// Write your JavaScript code.

function toggleSidebar() {
    if (window.innerWidth <= 992) return;

    const expanded = document.getElementById('sidebar-expanded');
    const collapsed = document.getElementById('sidebar-collapsed');
    const content = document.querySelector('.content');

    const isExpandedVisible = !expanded.classList.contains('d-none');

    if (isExpandedVisible) {
        expanded.classList.add('slide-out');
        setTimeout(() => {
            expanded.classList.add('d-none');
            expanded.classList.remove('slide-out');

            collapsed.classList.remove('d-none');
            collapsed.classList.add('slide-in');

            if (content) {
                content.style.marginLeft = "80px";
            }

            // ✅ Save state
            localStorage.setItem("sidebarState", "collapsed");

            setTimeout(() => collapsed.classList.remove('slide-in'), 300);
        }, 300);
    } else {
        collapsed.classList.add('slide-out');
        setTimeout(() => {
            collapsed.classList.add('d-none');
            collapsed.classList.remove('slide-out');

            expanded.classList.remove('d-none');
            expanded.classList.add('slide-in');

            if (content) {
                content.style.marginLeft = "260px";
            }

            // ✅ Save state
            localStorage.setItem("sidebarState", "expanded");

            setTimeout(() => expanded.classList.remove('slide-in'), 300);
        }, 300);
    }
}


document.addEventListener("DOMContentLoaded", function () {
    const expanded = document.getElementById('sidebar-expanded');
    const collapsed = document.getElementById('sidebar-collapsed');
    const content = document.querySelector('.content');

    const savedState = localStorage.getItem("sidebarState");

    if (savedState === "collapsed") {
        expanded.classList.add('d-none');
        collapsed.classList.remove('d-none');
        if (content) content.style.marginLeft = "80px";
    } else {
        // Default to expanded
        expanded.classList.remove('d-none');
        collapsed.classList.add('d-none');
        if (content) content.style.marginLeft = "260px";
    }
});


function toggleMobileSidebar() {
    const sidebar = document.getElementById('mobileSidebar');
    const overlay = document.getElementById('mobileOverlay');
    const isActive = !sidebar.classList.contains('d-none');

    if (!isActive) {
        sidebar.classList.remove('d-none');
        sidebar.classList.add('slide-in');
        overlay.classList.remove('d-none');
        document.body.style.overflow = 'hidden';
    } else {
        sidebar.classList.add('slide-out');
        setTimeout(() => {
            sidebar.classList.add('d-none');
            sidebar.classList.remove('slide-out', 'slide-in');
            overlay.classList.add('d-none');
            document.body.style.overflow = '';
        }, 300);
    }
}



document.addEventListener("DOMContentLoaded", function () {
    const sidebar = document.getElementById("main-sidebar");
    const content = document.querySelector(".content");

    if (sidebar) {
        sidebar.classList.add("show");
    }
    if (content) {
        content.classList.add("show");
    }
});

// Attach spinner logic to links
document.querySelectorAll('.spinner-link').forEach(link => {
    link.addEventListener('click', showFullPageSpinner);
});

// Show spinner function
function showFullPageSpinner() {
    if (typeof window.skipSpinner !== 'undefined' && window.skipSpinner) {
        console.log('Skipping spinner because skipSpinner is true.');
        return; // If skipping spinner, do nothing
    }

    const spinner = document.getElementById('full-page-spinner');
    if (spinner) {
        spinner.classList.remove('d-none');
    }
}

// Hide spinner function
function hideFullPageSpinner() {
    const spinner = document.getElementById('full-page-spinner');
    if (spinner) {
        spinner.classList.add('d-none');
    }
}

// Automatically hide spinner after page load
document.addEventListener('DOMContentLoaded', function () {
    hideFullPageSpinner();
});


function showToast(message) {
    const toast = document.getElementById("global-toast");
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 3000); // Show for 3 seconds
}

function showToast(message, type = "info") {
    const toast = document.getElementById("global-toast");

    if (!toast) return; // If toast div isn't found, exit safely

    toast.textContent = message;

    // You can optionally change background color based on `type`
    if (type === "success") {
        toast.style.backgroundColor = "#28a745"; // Green for success
    } else if (type === "error") {
        toast.style.backgroundColor = "#dc3545"; // Red for error
    } else if (type === "info") {
        toast.style.backgroundColor = "#333"; // Default dark gray
    }

    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 3000); // Toast stays for 3 seconds
}


function createDockTab() {
    const dock = document.getElementById('modalDock');
    if (dock) {
        dock.classList.remove('d-none');

        document.getElementById('restoreModalBtn')?.addEventListener('click', () => {
            const modalElement = document.getElementById('submissionFlowModal');
            const modal = bootstrap.Modal.getOrCreateInstance(modalElement);
            modalElement.classList.remove('d-none');
            modal.show();
            dock.classList.add('d-none'); // Hide dock after restore
        });
    }
}
