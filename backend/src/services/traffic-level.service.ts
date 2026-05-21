import { TrafficLevel, type TrafficLevelValue } from '../shared/enums/index.js';

export function classifyDensity(density: number): TrafficLevelValue {
  if (density >= 70) {
    return TrafficLevel.HIGH;
  }

  if (density >= 40) {
    return TrafficLevel.MEDIUM;
  }

  return TrafficLevel.LOW;
}
