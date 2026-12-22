# UML diagrams

## Class diagram

```mermaid
classDiagram
    direction LR

    class Patient {
        +Int id
        +String fullName
        +String document
        +String email
        +String phone
        +DateTime createdAt
    }

    class Doctor {
        +Int id
        +String fullName
        +String specialty
        +String email
        +DateTime createdAt
    }

    class Appointment {
        +Int id
        +Int patientId
        +Int doctorId
        +DateTime dateTime
        +String reason
        +AppointmentStatus status
        +DateTime createdAt
        +DateTime updatedAt
    }

    class AppointmentStatus {
        <<enumeration>>
        PENDING
        CONFIRMED
        COMPLETED
        CANCELLED
    }

    class AppointmentController {
        +list(req, res)
        +getById(req, res)
        +create(req, res)
        +updateStatus(req, res)
        +cancel(req, res)
    }

    class AppointmentService {
        +list(filters) Appointment[]
        +getById(id) Appointment
        +create(data) Appointment
        +updateStatus(id, status) Appointment
        +cancel(id) Appointment
    }

    class AppointmentRepository {
        +findAll(filters) Appointment[]
        +findById(id) Appointment
        +findDoctorConflict(doctorId, dateTime) Appointment
        +create(data) Appointment
        +updateStatus(id, status) Appointment
    }

    class PatientService {
        +list() Patient[]
        +create(data) Patient
    }

    class DoctorService {
        +list() Doctor[]
        +create(data) Doctor
    }

    class PatientRepository {
        +findAll() Patient[]
        +findById(id) Patient
        +create(data) Patient
    }

    class DoctorRepository {
        +findAll() Doctor[]
        +findById(id) Doctor
        +create(data) Doctor
    }

    class NotificationClient {
        +send(type, appointment) void
    }

    Patient "1" --> "0..*" Appointment : books
    Doctor "1" --> "0..*" Appointment : attends
    Appointment --> AppointmentStatus : has

    AppointmentController ..> AppointmentService : uses
    AppointmentService ..> AppointmentRepository : uses
    AppointmentService ..> PatientRepository : checks patient
    AppointmentService ..> DoctorRepository : checks doctor
    AppointmentService ..> NotificationClient : notifies
    PatientService ..> PatientRepository : uses
    DoctorService ..> DoctorRepository : uses
    AppointmentRepository ..> Appointment : stores
    PatientRepository ..> Patient : stores
    DoctorRepository ..> Doctor : stores
```

## Architecture and deployment

```mermaid
flowchart LR
    C[Client<br/>Postman / browser] -->|HTTP :3000| B

    subgraph DC[Docker Compose - appointments-net network]
        B[backend<br/>medical-appointments-backend] -->|Prisma :3306| DB[(db<br/>mysql:8.0)]
        B -->|HTTP :4000| N[notifications<br/>medical-appointments-notifications]
        DB --- V[(volume<br/>mysql_data)]
    end

    subgraph CI[GitHub Actions]
        G[push to main] --> T[Install and test] --> BU[Build images] -->|manual run| P[Publish]
    end

    P -->|docker push| H[(Docker Hub)]
    H -->|docker compose pull| DC
```
