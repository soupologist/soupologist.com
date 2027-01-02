// where each city's dot sits on the /socials map, and which side its label
// goes so neighbours don't collide
export const cities = {
  mumbai: { label: "mumbai", lat: 19.076, lng: 72.878, side: "left" },
  delhi: { label: "delhi ncr", lat: 28.614, lng: 77.209, side: "left" },
  bengaluru: { label: "bengaluru", lat: 12.972, lng: 77.595, side: "right" },
  pune: { label: "pune", lat: 18.52, lng: 73.857, side: "right" },
  chandigarh: { label: "chandigarh", lat: 30.733, lng: 76.779, side: "left" },
  hyderabad: { label: "hyderabad", lat: 17.385, lng: 78.487, side: "right" },
  kolkata: { label: "kolkata", lat: 22.573, lng: 88.364, side: "left" },
  lucknow: { label: "lucknow", lat: 26.847, lng: 80.946, side: "right" },
  dehradun: { label: "dehradun", lat: 30.317, lng: 78.032, side: "right" },
} as const;

export type City = keyof typeof cities;
export const cityKeys = Object.keys(cities) as [City, ...City[]];
