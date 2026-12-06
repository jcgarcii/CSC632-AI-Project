document.addEventListener("DOMContentLoaded", function () {
    const sources = [
        { name: "Acme Refinery", lat: 41.8781, lng: -87.6298, status: "Upcoming Test" },
        { name: "Beta Plastics", lat: 40.1106, lng: -88.2073, status: "Open Inquiry" }
    ];
    initDashboardMap(sources);
});
