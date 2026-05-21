import { describe, expect, it } from 'vitest';
import { classifyDensity } from '../services/traffic-level.service.js';
import { TrafficLevel } from '../shared/enums/index.js';

describe('traffic density classification', () => {
  it('classifies low density', () => {
    expect(classifyDensity(10)).toBe(TrafficLevel.LOW);
    expect(classifyDensity(39)).toBe(TrafficLevel.LOW);
  });

  it('classifies medium density', () => {
    expect(classifyDensity(40)).toBe(TrafficLevel.MEDIUM);
    expect(classifyDensity(69)).toBe(TrafficLevel.MEDIUM);
  });

  it('classifies high density', () => {
    expect(classifyDensity(70)).toBe(TrafficLevel.HIGH);
    expect(classifyDensity(100)).toBe(TrafficLevel.HIGH);
  });
});
