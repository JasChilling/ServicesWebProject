# UML

## Use Case

```mermaid
flowchart LR
  Admin[ADMIN] --> Auth[Authenticate]
  Operator[OPERATOR] --> Auth
  Admin --> Zones[Manage traffic zones]
  Operator --> Vehicles[Track vehicles]
  Operator --> Incidents[Declare incidents]
  Admin --> Notifications[Send notifications]
  Operator --> Notifications
  Zones --> Dashboard[Dashboard supervision]
  Vehicles --> Dashboard
  Incidents --> Dashboard
```

## Class Diagram

```mermaid
classDiagram
  class User {
    uuid id
    string name
    string email
    UserRole role
  }
  class Vehicle {
    uuid id
    string plateNumber
    string type
    VehicleStatus status
  }
  class VehiclePosition {
    uuid id
    float latitude
    float longitude
    float speed
  }
  class TrafficZone {
    uuid id
    string name
    int density
    TrafficLevel level
  }
  class Incident {
    uuid id
    IncidentType type
    IncidentStatus status
  }
  class Notification {
    uuid id
    string title
    boolean read
  }

  User "1" --> "*" Vehicle : creates
  Vehicle "1" --> "*" VehiclePosition : records
  TrafficZone "1" --> "*" Incident : contains
  User "1" --> "*" Incident : reports
  User "1" --> "*" Notification : receives
```

## Deployment

```mermaid
flowchart TB
  Browser[Angular + PrimeNG] -->|HTTP GraphQL| Api[Express GraphQL Gateway]
  Browser <-->|Socket.IO| Api
  Api --> Auth[Auth Service]
  Api --> Vehicle[Vehicle Service]
  Api --> Traffic[Traffic Service]
  Api --> Incident[Incident Service]
  Api --> Notify[Notification Service]
  Auth --> Db[(PostgreSQL)]
  Vehicle --> Db
  Traffic --> Db
  Incident --> Db
  Notify --> Db
```
