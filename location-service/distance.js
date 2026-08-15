// Calculates distance between two lat/lng points in kilometers
function getDistanceKm(lat1, lng1, lat2, lng2) {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(degrees) {
  return degrees * (Math.PI / 180);
}

// Estimate travel time assuming average speed of 30 km/h (city traffic)
function estimateTimeMinutes(distanceKm, avgSpeedKmh = 30) {
  return Math.round((distanceKm / avgSpeedKmh) * 60);
}

module.exports = { getDistanceKm, estimateTimeMinutes };
