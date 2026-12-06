// utility.js

// Smoothly clears any child elements inside a container
function clearElement(element) {
    while (element.firstChild) {
        element.removeChild(element.firstChild);
    }
}

// Creates a suggestion item (as a clickable button/list-group-item)
function createSuggestionItem(source) {
    const item = document.createElement('button');
    item.className = 'list-group-item list-group-item-action';
    item.setAttribute('data-source-id', source.SourceID);
    item.innerHTML = `<strong>${source.SourceID}</strong> - ${source.Name}`;
    return item;
}

// Handles populating the suggestions based on a search query
function populateSuggestions(sources, query) {
    const suggestionsContainer = document.getElementById('searchSuggestions');
    clearElement(suggestionsContainer);

    const filteredSources = sources.filter(source =>
        source.SourceID.toLowerCase().includes(query.toLowerCase()) ||
        source.Name.toLowerCase().includes(query.toLowerCase())
    );

    if (filteredSources.length === 0) {
        const noResultItem = document.createElement('div');
        noResultItem.className = 'list-group-item text-muted';
        noResultItem.textContent = 'No results found.';
        suggestionsContainer.appendChild(noResultItem);
    } else {
        filteredSources.forEach(source => {
            const item = createSuggestionItem(source);
            suggestionsContainer.appendChild(item);
        });
    }
}

document.addEventListener("DOMContentLoaded", function () {
    const profileToggle = document.getElementById("profileToggle");
    const profileMenu = document.getElementById("profileMenu");
    const profileChevron = document.getElementById("profileChevron");

    if (profileToggle) {
        profileToggle.addEventListener("click", () => {
            profileMenu.classList.toggle("d-none");
            profileMenu.classList.toggle("show");
            profileChevron.style.transform = profileMenu.classList.contains("show")
                ? "rotate(180deg)"
                : "rotate(0deg)";
        });
    }
});


function initDashboardMap(sources = []) {
    if (!L) return;

    const map = L.map('dashboardMap').setView([40.0, -89.0], 6); // center Illinois
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    // Drop mock pins
    sources.forEach(src => {
        L.marker([src.lat, src.lng])
            .addTo(map)
            .bindPopup(`<strong>${src.name}</strong><br>${src.status}`);
    });
}



document.addEventListener("DOMContentLoaded", function () {
    const sources = [
        { name: "Acme Refinery", lat: 41.8781, lng: -87.6298, status: "Upcoming Test" },
        { name: "Beta Plastics", lat: 40.1106, lng: -88.2073, status: "Open Inquiry" }
    ];
    initDashboardMap(sources);
});


// Utility to handle the profile menu toggle