export type TrafficLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export type TrafficZone = {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  radiusMeters: number;
  density: number;
  level: TrafficLevel;
};
