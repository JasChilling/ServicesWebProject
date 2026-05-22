import { Router } from 'express';
import { z } from 'zod';
import { AppError } from '../shared/errors.js';

const reverseGeocodeSchema = z.object({
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180)
});

type Coordinates = z.infer<typeof reverseGeocodeSchema>;

type NominatimAddress = Record<string, string | undefined>;

type NominatimReverseResponse = {
  display_name?: string;
  name?: string;
  address?: NominatimAddress;
};

type ReverseGeocodeResult = {
  label: string;
  displayName: string;
  latitude: number;
  longitude: number;
  source: 'nominatim' | 'fallback';
};

const nominatimReverseUrl = 'https://nominatim.openstreetmap.org/reverse';
const userAgent = 'UrbanTrafficGraphQL/1.0 (local-development)';
const reverseGeocodeCache = new Map<string, ReverseGeocodeResult>();

export const geocodingRoutes = Router();

geocodingRoutes.get('/geocoding/reverse', async (req, res, next) => {
  try {
    const parsedCoordinates = reverseGeocodeSchema.safeParse({
      latitude: req.query.latitude ?? req.query.lat,
      longitude: req.query.longitude ?? req.query.lng ?? req.query.lon
    });

    if (!parsedCoordinates.success) {
      throw new AppError('Invalid coordinates', 400, 'INVALID_COORDINATES');
    }

    const coordinates = parsedCoordinates.data;
    const key = cacheKey(coordinates);
    const cachedResult = reverseGeocodeCache.get(key);
    if (cachedResult) {
      res.json(cachedResult);
      return;
    }

    const result = await reverseGeocode(coordinates);
    reverseGeocodeCache.set(key, result);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

async function reverseGeocode(coordinates: Coordinates): Promise<ReverseGeocodeResult> {
  const fallback = fallbackResult(coordinates);
  const url = new URL(nominatimReverseUrl);
  url.searchParams.set('format', 'jsonv2');
  url.searchParams.set('lat', String(coordinates.latitude));
  url.searchParams.set('lon', String(coordinates.longitude));
  url.searchParams.set('zoom', '18');
  url.searchParams.set('addressdetails', '1');
  url.searchParams.set('accept-language', 'fr');

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'User-Agent': userAgent
      },
      signal: controller.signal
    });

    if (!response.ok) {
      return fallback;
    }

    const data = (await response.json()) as NominatimReverseResponse;
    const label = buildLocationLabel(data) || buildDisplayNameLabel(data.display_name) || fallback.label;
    const displayName = data.display_name?.trim() || label;

    return {
      ...coordinates,
      label,
      displayName,
      source: label === fallback.label ? 'fallback' : 'nominatim'
    };
  } catch {
    return fallback;
  } finally {
    clearTimeout(timeout);
  }
}

function buildLocationLabel(data: NominatimReverseResponse) {
  const address = data.address ?? {};
  const primary =
    data.name ??
    address.road ??
    address.neighbourhood ??
    address.suburb ??
    address.city_district ??
    address.city ??
    address.town ??
    address.village;
  const secondary =
    primary === address.road
      ? address.neighbourhood ?? address.suburb ?? address.city_district
      : address.road ?? address.neighbourhood ?? address.suburb ?? address.city_district;
  const city = address.city ?? address.town ?? address.village ?? address.municipality ?? address.county ?? address.state;

  return uniqueParts([primary, secondary, city]).slice(0, 3).join(', ');
}

function buildDisplayNameLabel(displayName: string | undefined) {
  return uniqueParts(displayName?.split(',') ?? [])
    .slice(0, 3)
    .join(', ');
}

function uniqueParts(parts: Array<string | undefined>) {
  const seen = new Set<string>();

  return parts
    .map((part) => part?.trim())
    .filter((part): part is string => {
      if (!part) {
        return false;
      }

      const normalizedPart = part.toLocaleLowerCase();
      if (seen.has(normalizedPart)) {
        return false;
      }

      seen.add(normalizedPart);
      return true;
    });
}

function fallbackResult(coordinates: Coordinates): ReverseGeocodeResult {
  const label = formatCoordinates(coordinates);
  return {
    ...coordinates,
    label,
    displayName: label,
    source: 'fallback'
  };
}

function cacheKey(coordinates: Coordinates) {
  return `${coordinates.latitude.toFixed(5)},${coordinates.longitude.toFixed(5)}`;
}

function formatCoordinates(coordinates: Coordinates) {
  return `${coordinates.latitude.toFixed(5)}, ${coordinates.longitude.toFixed(5)}`;
}
