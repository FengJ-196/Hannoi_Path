"use strict";

// Fictional D9 origin and gate coordinates for the offline campus scenario.
async function mockCurrentPosition() {
  return {coords: {latitude: 21.0032, longitude: 105.8459, accuracy: 10}};
}

// A local fixture models the relevant Google SearchDestinations response fields.
async function mockPickupDestinations() {
  return {destinations: pickups.map((place, index) => {
    const [latitude, longitude] = place.location;
    return {
      primary: {formattedAddress: place.address},
      navigationPoints: [{
        navigationPointToken: String(index), displayName: {text: place.name},
        location: {latitude, longitude}, travelModes: ["DRIVE"], usages: ["PICKUP"]
      }]
    };
  })};
}

async function findCampusPickups() {
  const {coords} = await mockCurrentPosition();
  const {destinations} = await mockPickupDestinations();
  const longitudeScale = Math.cos(coords.latitude * Math.PI / 180);
  const distance = point => Math.hypot(point.location.latitude - coords.latitude,
    (point.location.longitude - coords.longitude) * longitudeScale);
  const candidates = destinations.flatMap(destination => destination.navigationPoints)
    .filter(point => point.travelModes.includes("DRIVE") && point.usages.includes("PICKUP"));
  candidates.sort((a, b) => distance(a) - distance(b));
  return candidates.map(point => Number(point.navigationPointToken));
}
