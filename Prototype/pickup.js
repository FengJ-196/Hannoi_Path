"use strict";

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
  const {destinations} = await mockPickupDestinations();
  const candidates = destinations.flatMap(destination => destination.navigationPoints)
    .filter(point => point.travelModes.includes("DRIVE") && point.usages.includes("PICKUP"));
  // Rank the meeting spots by their simulated walking routes from D9.
  return candidates.map(point => Number(point.navigationPointToken))
    .sort((a, b) => pickups[a].metres - pickups[b].metres);
}
