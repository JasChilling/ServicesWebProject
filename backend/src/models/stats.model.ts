import { prisma } from '../db/prisma.js';

export async function getDashboardStats() {
  const [vehicles, zones, congestedZones, activeIncidents, unreadNotifications, density] =
    await Promise.all([
      prisma.vehicle.count(),
      prisma.trafficZone.count(),
      prisma.trafficZone.count({ where: { level: 'HIGH' } }),
      prisma.incident.count({ where: { status: { not: 'RESOLVED' } } }),
      prisma.notification.count({ where: { read: false } }),
      prisma.trafficZone.aggregate({ _avg: { density: true } })
    ]);

  return {
    vehicles,
    zones,
    congestedZones,
    activeIncidents,
    unreadNotifications,
    averageDensity: Math.round(density._avg.density ?? 0)
  };
}
