# UML

## Class Diagram

@startuml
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

@enduml

## Deployment

@startuml
top to bottom direction

rectangle "Angular + PrimeNG" as Browser
rectangle "Express GraphQL Gateway" as Api
rectangle "Auth Service" as Auth
rectangle "Vehicle Service" as Vehicle
rectangle "Traffic Service" as Traffic
rectangle "Incident Service" as Incident
rectangle "Notification Service" as Notify
database "PostgreSQL" as Db

Browser --> Api : HTTP GraphQL
Browser <--> Api : Socket.IO

Api --> Auth
Api --> Vehicle
Api --> Traffic
Api --> Incident
Api --> Notify

Auth --> Db
Vehicle --> Db
Traffic --> Db
Incident --> Db
Notify --> Db

@enduml
