export type IncidentType = 'ACCIDENT' | 'ROADWORK' | 'ROAD_CLOSED' | 'TRAFFIC_JAM';
export type IncidentStatus = 'REPORTED' | 'IN_PROGRESS' | 'RESOLVED';

export type Incident = {
  id: string;
  title: string;
  type: IncidentType;
  status: IncidentStatus;
  description?: string | null;
  latitude: number;
  longitude: number;
  zoneId?: string | null;
  createdAt: string;
};
