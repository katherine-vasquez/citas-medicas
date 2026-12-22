# Medical Appointments REST API

A REST API to manage patients, doctors, and medical appointments. It prevents double bookings, keeps cancelled appointments on record, and sends every change to a separate notifications service.

## Features

- Register and list patients and doctors
- Book appointments, change their status, and cancel them without deleting the record
- Reject two active appointments for the same doctor at the same time
- Filter appointments by date, patient, doctor, and status
- Field-by-field validation errors
- Automatic retries while the database starts

## Tech stack

Node.js 20, Express 4, MySQL 8, Prisma 5, Docker Compose, and GitHub Actions.

## Architecture

The API is split into layers: controllers handle HTTP, services hold the business rules, and repositories are the only code that uses Prisma. Each layer receives its dependencies from `app.js`, so the tests run with in-memory repositories.

```mermaid
flowchart LR
    C[Client] -->|HTTP :3000| B[Backend API]
    B -->|Prisma| D[(MySQL)]
    B -->|HTTP :4000| N[Notifications service]
```

If the notifications service is down, the appointment is still saved. The service builds a message for the patient and keeps it in memory. It does not send emails or SMS.

There is a class diagram and a deployment diagram in [docs/UML.md](./docs/UML.md).

## Getting started

You need Docker with Docker Compose.

```bash
git clone https://github.com/katherine-vasquez/medical-appointments-rest-api.git
cd medical-appointments-rest-api
cp .env.example .env
```

Change the passwords in `.env`, then build and start the services:

```bash
docker compose up -d --build
```

The API runs at `http://localhost:3000` with fictional sample data. Notifications are listed at `http://localhost:4000/notifications`.

Try it:

```bash
curl http://localhost:3000/patients
curl "http://localhost:3000/appointments?date=2026-11-02"
curl -X POST http://localhost:3000/appointments -H "Content-Type: application/json" \
  -d '{"patientId":5,"doctorId":2,"dateTime":"2030-01-15T15:00:00Z","reason":"Checkup"}'
curl -X PATCH http://localhost:3000/appointments/1/status -H "Content-Type: application/json" \
  -d '{"status":"CONFIRMED"}'
```

To stop the services, run `docker compose down`. The data stays in a Docker volume.

### Without Docker

You need Node.js 20 or later and a MySQL 8 database.

```bash
cd backend
npm install
export DATABASE_URL="mysql://user:password@localhost:3306/medical_appointments"
npx prisma migrate deploy
npm run seed
npm run dev
```

To run the notifications service too, start it with `npm start` in the `notifications` folder and set `NOTIFICATIONS_URL=http://localhost:4000` before starting the API.

## Endpoints

| Method | Path | Description | Responses |
|---|---|---|---|
| GET | `/patients` | List patients | 200 |
| POST | `/patients` | Create a patient | 201, 400, 409 |
| GET | `/doctors` | List doctors | 200 |
| POST | `/doctors` | Create a doctor | 201, 400, 409 |
| GET | `/appointments` | List appointments. Filters: `date`, `patientId`, `doctorId`, `status` | 200, 400 |
| GET | `/appointments/:id` | Get one appointment | 200, 400, 404 |
| POST | `/appointments` | Book an appointment | 201, 400, 404, 409 |
| PATCH | `/appointments/:id/status` | Change the status | 200, 400, 404, 409 |
| DELETE | `/appointments/:id` | Cancel an appointment | 200, 400, 404, 409 |
| GET | `/health` | Service status | 200 |

The status values are `PENDING`, `CONFIRMED`, `COMPLETED`, and `CANCELLED`.

## Tests

```bash
cd backend
npm test
```

The 14 tests start the API and call its endpoints. They use in-memory data, so they do not need MySQL.

## CI/CD

The [GitHub Actions workflow](./.github/workflows/ci-cd.yml) runs on every push and pull request to `main`. It validates the Prisma schema, runs the tests, and builds both Docker images. To publish the images to Docker Hub, start the workflow by hand from the Actions tab. That step uses the `DOCKERHUB_USERNAME` and `DOCKERHUB_TOKEN` repository secrets.

## Project structure

```
backend/          REST API, Prisma schema, migrations, and tests
notifications/    Notifications service
sql/              The same schema and data in plain SQL, with sample queries and a trigger
docs/             UML diagrams
```

## Not included

The API has no login or user roles, so it should not be used with real patient data.
