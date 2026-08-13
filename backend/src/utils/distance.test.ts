import { calculateDistanceKm } from "./distance";

const distance = calculateDistanceKm(
  19.0760,
  72.8777,
  19.0860,
  72.8777
);

console.log(`Distance: ${distance.toFixed(3)} km`);
