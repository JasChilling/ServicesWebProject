export const typeDefs = `#graphql
  enum UserRole {
    ADMIN
    OPERATOR
  }

  enum VehicleStatus {
    ACTIVE
    INACTIVE
  }

  enum TrafficLevel {
    LOW
    MEDIUM
    HIGH
  }

  enum IncidentType {
    ACCIDENT
    ROADWORK
    ROAD_CLOSED
    TRAFFIC_JAM
  }

  enum IncidentStatus {
    REPORTED
    IN_PROGRESS
    RESOLVED
  }

  type User {
    id: ID!
    name: String!
    email: String!
    role: UserRole!
    createdAt: String!
  }

  type AuthPayload {
    token: String!
    user: User!
  }

  type Vehicle {
    id: ID!
    plateNumber: String!
    type: String!
    status: VehicleStatus!
    description: String
    createdBy: ID
    createdAt: String!
    positions: [VehiclePosition!]!
  }

  type VehiclePosition {
    id: ID!
    vehicleId: ID!
    latitude: Float!
    longitude: Float!
    speed: Float!
    recordedAt: String!
  }

  type TrafficZone {
    id: ID!
    name: String!
    latitude: Float!
    longitude: Float!
    radiusMeters: Int!
    density: Int!
    level: TrafficLevel!
    createdAt: String!
  }

  type Incident {
    id: ID!
    title: String!
    type: IncidentType!
    status: IncidentStatus!
    description: String
    latitude: Float!
    longitude: Float!
    zoneId: ID
    reportedBy: ID
    createdAt: String!
    updatedAt: String!
  }

  type Notification {
    id: ID!
    userId: ID
    title: String!
    message: String!
    read: Boolean!
    createdAt: String!
  }

  type DashboardStats {
    vehicles: Int!
    zones: Int!
    congestedZones: Int!
    activeIncidents: Int!
    unreadNotifications: Int!
    averageDensity: Int!
  }

  input RegisterInput {
    name: String!
    email: String!
    password: String!
    role: UserRole
  }

  input LoginInput {
    email: String!
    password: String!
  }

  input CreateVehicleInput {
    plateNumber: String!
    type: String!
    status: VehicleStatus
    description: String
  }

  input RecordPositionInput {
    vehicleId: ID!
    latitude: Float!
    longitude: Float!
    speed: Float
  }

  input CreateTrafficZoneInput {
    name: String!
    latitude: Float!
    longitude: Float!
    radiusMeters: Int!
    density: Int
  }

  input CreateIncidentInput {
    title: String!
    type: IncidentType!
    description: String
    latitude: Float!
    longitude: Float!
    zoneId: ID
  }

  input SendNotificationInput {
    userId: ID
    title: String!
    message: String!
  }

  type Query {
    me: User
    stats: DashboardStats!
    vehicles: [Vehicle!]!
    vehicle(id: ID!): Vehicle!
    vehiclePositions(vehicleId: ID!): [VehiclePosition!]!
    trafficZones: [TrafficZone!]!
    congestedZones: [TrafficZone!]!
    incidents(status: IncidentStatus, type: IncidentType): [Incident!]!
    notifications(unreadOnly: Boolean): [Notification!]!
  }

  type Mutation {
    register(input: RegisterInput!): AuthPayload!
    login(input: LoginInput!): AuthPayload!
    addVehicle(input: CreateVehicleInput!): Vehicle!
    recordVehiclePosition(input: RecordPositionInput!): VehiclePosition!
    createTrafficZone(input: CreateTrafficZoneInput!): TrafficZone!
    updateTrafficDensity(zoneId: ID!, density: Int!): TrafficZone!
    declareIncident(input: CreateIncidentInput!): Incident!
    updateIncidentStatus(id: ID!, status: IncidentStatus!): Incident!
    sendNotification(input: SendNotificationInput!): Notification!
    markNotificationRead(id: ID!): Notification!
  }
`;
