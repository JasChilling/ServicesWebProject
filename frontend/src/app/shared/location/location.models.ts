export type LocationTarget = 'position' | 'zone' | 'incident';

export type Coordinates = {
  latitude: number;
  longitude: number;
};

export type LocationSuggestion = Coordinates & {
  id: string;
  label: string;
  detail: string;
};

export type LocationInputEvent = {
  target: LocationTarget;
  value: string;
};

export type MapPointSelection = Coordinates & {
  label: string;
};

export type ApplyCoordinatesOptions = {
  updateNamedField?: boolean;
};
