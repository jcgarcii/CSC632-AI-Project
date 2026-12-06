// region Dark Mode Toggle
document.addEventListener("DOMContentLoaded", function () {
    const darkModeToggle = document.getElementById("darkModeToggle");
    const body = document.body;

    // Load user's theme preference
    if (localStorage.getItem("theme") === "dark") {
        body.classList.add("dark-mode");
        darkModeToggle.checked = true;
    }

    darkModeToggle.addEventListener("change", function () {
        if (darkModeToggle.checked) {
            body.classList.add("dark-mode");
            localStorage.setItem("theme", "dark");
            showToast("Dark Mode Enabled ✅"); 
        } else {
            body.classList.remove("dark-mode");
            localStorage.setItem("theme", "light");
            showToast("Light Mode Enabled ☀️"); 
        }
    });
});

// Accessibility Settings
document.addEventListener("DOMContentLoaded", function () {
    const html = document.documentElement;
    const fontSizeSelector = document.getElementById("fontSizeSelector");
    const highContrastToggle = document.getElementById("highContrastToggle");
    const resetBtn = document.getElementById("resetAccessibility");

    // Load saved preferences
    if (localStorage.getItem("fontSize")) {
        html.style.fontSize = getFontSizeValue(localStorage.getItem("fontSize"));
        fontSizeSelector.value = localStorage.getItem("fontSize");
    }
    if (localStorage.getItem("highContrast") === "true") {
        document.body.classList.add("high-contrast");
        highContrastToggle.checked = true;
    }

    // Font Size Change
    fontSizeSelector.addEventListener("change", function () {
        const size = fontSizeSelector.value;
        html.style.fontSize = getFontSizeValue(size);
        localStorage.setItem("fontSize", size);
        showToast("Font Size Updated 🔠"); 
    });

    // High Contrast Toggle
    highContrastToggle.addEventListener("change", function () {
        if (highContrastToggle.checked) {
            document.body.classList.add("high-contrast");
            localStorage.setItem("highContrast", "true");
            showToast("High Contrast Enabled ♿");
        } else {
            document.body.classList.remove("high-contrast");
            localStorage.setItem("highContrast", "false");
            showToast("High Contrast Disabled ♻️");
        }
    });

    // Reset Button
    resetBtn.addEventListener("click", function () {
        html.style.fontSize = "16px";
        fontSizeSelector.value = "normal";
        document.body.classList.remove("high-contrast");
        highContrastToggle.checked = false;
        localStorage.removeItem("fontSize");
        localStorage.removeItem("highContrast");
        showToast("Accessibility Settings Reset 🔄"); 
    });

    function getFontSizeValue(size) {
        switch (size) {
            case "large": return "18px";
            case "x-large": return "20px";
            default: return "16px";
        }
    }
});
