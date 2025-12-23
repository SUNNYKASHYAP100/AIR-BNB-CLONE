const { OpenCageGeocoder } = require('opencage-api-client');
const apiKey = process.env.OPENCAGE_API_KEY;

const geocode = async (address) => {
    const geocoder = new OpenCageGeocoder(apiKey);
    
    try {
        const response = await geocoder.geocode(address);
        const results = response.results;

        if (results.length > 0) {
            const location = results[0].geometry;
            return {
                lng: location.lng,
                lat: location.lat
            };
        } else {
            console.log('No results found');
            return null;
        }
    } catch (error) {
        console.error('Geocoding error:', error);
        return null;
    }
};

module.exports = geocode;
