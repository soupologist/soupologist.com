import * as bengaluru from "./bengaluru";
import type { City } from "./socials";

interface CityMap {
  width: number;
  height: number;
  outline: string;
  borders: string;
  project: (lat: number, lng: number) => { x: number; y: number };
  // the credit under the map, which the licence asks for
  source: string;
  license: { name: string; href: string };
}

// the cities you can open from /socials
export const cityMaps: Partial<Record<City, CityMap>> = {
  bengaluru: {
    ...bengaluru,
    borders: bengaluru.wards,
    source: "https://github.com/datameet/Municipal_Spatial_Data/tree/master/Bangalore",
    license: {
      name: "cc by-sa 2.5 in",
      href: "https://creativecommons.org/licenses/by-sa/2.5/in/",
    },
  },
};
