import type { LandmarkArt } from './art/landmarks';

/** x and y on the map */
export type Point = [x: number, y: number];

/** left, top, right, bottom on the map */
export type Bounds = [left: number, top: number, right: number, bottom: number];

export type ProvinceId = 'batanes' | 'cagayan' | 'isabela' | 'nueva-vizcaya' | 'quirino';
export type IslandId = 'luzon' | 'visayas' | 'mindanao';

/** 0 = Luzon, 1 = Visayas, 2 = Mindanao */
export type IslandIndex = 0 | 1 | 2;

export interface Province {
  name: string;
  about: string;
  art: LandmarkArt;
  color: string;
}

export interface Town {
  /** Used in the address (#iguig) and when saving, so never change it once people have entries. */
  id: string;
  province: ProvinceId;
  name: string;
  /** The town's name in the map data, when it differs from `name` */
  mapName?: string;
  landmark: string;
  art: LandmarkArt;
  about: string;
  source?: string;
}

export interface HomeLandmark {
  name: string;
  place: string;
  longitude: number;
  latitude: number;
  art: LandmarkArt;
  island: IslandIndex;
}

export interface Island {
  id: IslandId;
  name: string;
  color: string;
  /** Where its sign sits */
  longitude: number;
  latitude: number;
}

export interface Entry {
  been: boolean;
  /** YYYY-MM-DD, or empty */
  date: string;
  note: string;
  weather: string;
  temperature: string;
  mood: string;
  /** When it was last changed, in milliseconds */
  at?: number;
}

export interface Photo {
  id: string;
  /** The town's id */
  place: string;
  url: string;
  /** Where the file is stored online. Photos kept on this device have none. */
  path?: string;
}
