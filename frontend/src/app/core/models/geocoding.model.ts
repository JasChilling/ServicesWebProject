export type ReverseGeocodeResult = {
  label: string;
  displayName: string;
  latitude: number;
  longitude: number;
  source: 'nominatim' | 'fallback';
};
