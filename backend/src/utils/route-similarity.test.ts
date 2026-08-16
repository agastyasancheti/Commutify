import { calculateRouteSimilarity } from "./route-similarity";

const routeA = [
  { latitude: 18.470000, longitude: 73.864444 },
  { latitude: 18.468000, longitude: 73.864444 },
  { latitude: 18.465000, longitude: 73.864444 },
  { latitude: 18.462000, longitude: 73.864444 },
  { latitude: 18.460556, longitude: 73.864444 },
];

const routeB = [
  { latitude: 18.470000, longitude: 73.864444 },
  { latitude: 18.468000, longitude: 73.864444 },
  { latitude: 18.465000, longitude: 73.864444 },
  { latitude: 18.462000, longitude: 73.870000 },
  { latitude: 18.460000, longitude: 73.875000 },
];
const similarity = calculateRouteSimilarity(routeA, routeB);

console.log("Route similarity:", similarity);
console.log("Percentage:", `${similarity * 100}%`);