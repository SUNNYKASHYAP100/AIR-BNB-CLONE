const apiKey = TILEHOSTING_API_KEY; // Use the global variable set in show.ejs

const map = new maplibregl.Map({
    container: 'map',
    style: `https://api.maptiler.com/maps/basic-v2/style.json?key=${apiKey}`,
    center: [listingCoordinates.lng, listingCoordinates.lat], // Set center based on listing coordinates
    zoom: 12
});

function addMarker(lng, lat, popupText) {
    new maplibregl.Marker()
        .setLngLat([lng, lat])
        .setPopup(new maplibregl.Popup({ offset: 25 })
        .setHTML(`<h4>${listingName}</h4><p>Exact Location provided after booking</p>`))
        .addTo(map);
    
}

// Check if listingCoordinates is valid before using it
if (listingCoordinates && listingCoordinates.lng !== undefined && listingCoordinates.lat !== undefined) {
    console.log('Listing Coordinates:', listingCoordinates); // Debugging
    map.setCenter([listingCoordinates.lng, listingCoordinates.lat]);
    map.setZoom(9);
    addMarker(listingCoordinates.lng, listingCoordinates.lat, listingName);
} else {
    console.error('listingCoordinates is not defined or invalid:', listingCoordinates);
}
