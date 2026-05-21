import { getDashboardStats } from '../models/stats.model.js';
import { getVehiclePositions } from '../services/vehicle.service.js';
import { login, register } from '../services/auth.service.js';
import {
  addVehicle,
  getVehicle,
  getVehicles,
  recordVehiclePosition
} from '../services/vehicle.service.js';
import {
  addTrafficZone,
  getCongestedZones,
  getTrafficZones,
  measureTrafficDensity
} from '../services/traffic.service.js';
import {
  changeIncidentStatus,
  declareIncident,
  getIncidents
} from '../services/incident.service.js';
import {
  getNotifications,
  readNotification,
  sendNotification
} from '../services/notification.service.js';
import { requireAuth, requireRole } from '../middlewares/auth.middleware.js';
import { UserRole } from '../shared/enums/index.js';
import type { GraphQLContext } from './context.js';

type ResolverArgs = Record<string, unknown>;

export const resolvers = {
  Query: {
    me: (_parent: unknown, _args: ResolverArgs, context: GraphQLContext) => context.user,
    stats: (_parent: unknown, _args: ResolverArgs, context: GraphQLContext) => {
      requireAuth(context);
      return getDashboardStats();
    },
    vehicles: (_parent: unknown, _args: ResolverArgs, context: GraphQLContext) => {
      requireAuth(context);
      return getVehicles();
    },
    vehicle: (_parent: unknown, args: { id: string }, context: GraphQLContext) => {
      requireAuth(context);
      return getVehicle(args.id);
    },
    vehiclePositions: (_parent: unknown, args: { vehicleId: string }, context: GraphQLContext) => {
      requireAuth(context);
      return getVehiclePositions(args.vehicleId);
    },
    trafficZones: (_parent: unknown, _args: ResolverArgs, context: GraphQLContext) => {
      requireAuth(context);
      return getTrafficZones();
    },
    congestedZones: (_parent: unknown, _args: ResolverArgs, context: GraphQLContext) => {
      requireAuth(context);
      return getCongestedZones();
    },
    incidents: (
      _parent: unknown,
      args: { status?: string | null; type?: string | null },
      context: GraphQLContext
    ) => {
      requireAuth(context);
      return getIncidents(args);
    },
    notifications: (
      _parent: unknown,
      args: { unreadOnly?: boolean | null },
      context: GraphQLContext
    ) => {
      const user = requireAuth(context);
      return getNotifications(user, args.unreadOnly);
    }
  },
  Mutation: {
    register: (
      _parent: unknown,
      args: { input: Parameters<typeof register>[0] },
      context: GraphQLContext
    ) => register(args.input, context.user),
    login: (_parent: unknown, args: { input: Parameters<typeof login>[0] }) => login(args.input),
    addVehicle: (
      _parent: unknown,
      args: { input: Parameters<typeof addVehicle>[0] },
      context: GraphQLContext
    ) => {
      const user = requireAuth(context);
      return addVehicle(args.input, user.id);
    },
    recordVehiclePosition: (
      _parent: unknown,
      args: { input: Parameters<typeof recordVehiclePosition>[0] },
      context: GraphQLContext
    ) => {
      requireAuth(context);
      return recordVehiclePosition(args.input);
    },
    createTrafficZone: (
      _parent: unknown,
      args: { input: Parameters<typeof addTrafficZone>[0] },
      context: GraphQLContext
    ) => {
      requireRole(context, [UserRole.ADMIN]);
      return addTrafficZone(args.input);
    },
    updateTrafficDensity: (
      _parent: unknown,
      args: { zoneId: string; density: number },
      context: GraphQLContext
    ) => {
      requireAuth(context);
      return measureTrafficDensity(args);
    },
    declareIncident: (
      _parent: unknown,
      args: { input: Parameters<typeof declareIncident>[0] },
      context: GraphQLContext
    ) => {
      const user = requireAuth(context);
      return declareIncident(args.input, user.id);
    },
    updateIncidentStatus: (
      _parent: unknown,
      args: { id: string; status: Parameters<typeof changeIncidentStatus>[0]['status'] },
      context: GraphQLContext
    ) => {
      requireAuth(context);
      return changeIncidentStatus(args);
    },
    sendNotification: (
      _parent: unknown,
      args: { input: Parameters<typeof sendNotification>[0] },
      context: GraphQLContext
    ) => {
      requireRole(context, [UserRole.ADMIN]);
      return sendNotification(args.input);
    },
    markNotificationRead: (_parent: unknown, args: { id: string }, context: GraphQLContext) => {
      const user = requireAuth(context);
      return readNotification(args.id, user);
    }
  },
  Vehicle: {
    positions: (vehicle: { id: string }, _args: ResolverArgs, context: GraphQLContext) => {
      requireAuth(context);
      return getVehiclePositions(vehicle.id);
    }
  }
};
