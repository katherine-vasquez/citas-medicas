// API tests with in-memory repositories (MySQL is not needed).
// Run with: npm test (uses the built-in Node.js test runner)
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../src/app');

function memoryRepos() {
  const db = { patients: [], doctors: [], appointments: [] };
  const withRelations = (a) =>
    a && {
      ...a,
      patient: db.patients.find((p) => p.id === a.patientId),
      doctor: db.doctors.find((d) => d.id === a.doctorId),
    };

  return {
    patientRepo: {
      findAll: async () => db.patients,
      findById: async (id) => db.patients.find((p) => p.id === id) || null,
      findByDocumentOrEmail: async (doc, email) =>
        db.patients.find((p) => p.document === doc || p.email === email) || null,
      create: async (data) => {
        const p = { id: db.patients.length + 1, ...data };
        db.patients.push(p);
        return p;
      },
    },
    doctorRepo: {
      findAll: async () => db.doctors,
      findById: async (id) => db.doctors.find((d) => d.id === id) || null,
      findByEmail: async (email) => db.doctors.find((d) => d.email === email) || null,
      create: async (data) => {
        const d = { id: db.doctors.length + 1, ...data };
        db.doctors.push(d);
        return d;
      },
    },
    appointmentRepo: {
      findAll: async (f = {}) =>
        db.appointments
          .filter((a) => (!f.patientId || a.patientId === f.patientId))
          .filter((a) => (!f.doctorId || a.doctorId === f.doctorId))
          .filter((a) => (!f.status || a.status === f.status))
          .filter((a) => (!f.date || a.dateTime.toISOString().startsWith(f.date)))
          .map(withRelations),
      findById: async (id) => withRelations(db.appointments.find((a) => a.id === id)) || null,
      findDoctorConflict: async (doctorId, dateTime) =>
        db.appointments.find(
          (a) => a.doctorId === doctorId && a.dateTime.getTime() === dateTime.getTime() && a.status !== 'CANCELLED',
        ) || null,
      create: async (data) => {
        const a = { id: db.appointments.length + 1, status: 'PENDING', ...data };
        db.appointments.push(a);
        return withRelations(a);
      },
      updateStatus: async (id, status) => {
        const a = db.appointments.find((x) => x.id === id);
        a.status = status;
        return withRelations(a);
      },
    },
  };
}

let server;
let base;
const future = new Date(Date.now() + 7 * 24 * 3600 * 1000);
future.setUTCHours(15, 0, 0, 0);
const futureIso = future.toISOString();

const call = async (method, path, body) => {
  const res = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, body: await res.json() };
};

before(async () => {
  const app = createApp({ ...memoryRepos(), notifier: null });
  server = app.listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(() => server.close());

test('GET /health returns ok', async () => {
  const r = await call('GET', '/health');
  assert.equal(r.status, 200);
});

test('POST /patients creates a patient (201)', async () => {
  const r = await call('POST', '/patients', {
    fullName: 'Ana Gómez', document: '111', email: 'ana@example.com', phone: '300',
  });
  assert.equal(r.status, 201);
  assert.equal(r.body.id, 1);
});

test('POST /patients with invalid data returns 400', async () => {
  const r = await call('POST', '/patients', { fullName: '', email: 'not-an-email' });
  assert.equal(r.status, 400);
  assert.ok(r.body.details.length >= 3);
});

test('POST /patients with a duplicate returns 409', async () => {
  const r = await call('POST', '/patients', {
    fullName: 'Someone Else', document: '111', email: 'someone.else@example.com', phone: '1',
  });
  assert.equal(r.status, 409);
});

test('POST /doctors and GET /doctors', async () => {
  const c = await call('POST', '/doctors', { fullName: 'Dr. Medina', specialty: 'General', email: 'medina@example.com' });
  assert.equal(c.status, 201);
  const l = await call('GET', '/doctors');
  assert.equal(l.body.length, 1);
  assert.equal(l.body[0].specialty, 'General');
});

test('POST /appointments without patient, doctor, or date returns 400', async () => {
  const r = await call('POST', '/appointments', { reason: 'x' });
  assert.equal(r.status, 400);
});

test('POST /appointments with an unknown patient returns 404', async () => {
  const r = await call('POST', '/appointments', { patientId: 99, doctorId: 1, dateTime: futureIso, reason: 'x' });
  assert.equal(r.status, 404);
});

test('POST /appointments books an appointment (201)', async () => {
  const r = await call('POST', '/appointments', { patientId: 1, doctorId: 1, dateTime: futureIso, reason: 'Checkup' });
  assert.equal(r.status, 201);
  assert.equal(r.body.status, 'PENDING');
});

test('Rejects two appointments with the same doctor at the same time (409)', async () => {
  const r = await call('POST', '/appointments', { patientId: 1, doctorId: 1, dateTime: futureIso, reason: 'Follow-up' });
  assert.equal(r.status, 409);
});

test('GET /appointments filters by date, patient, doctor, and status', async () => {
  const date = futureIso.slice(0, 10);
  assert.equal((await call('GET', `/appointments?date=${date}`)).body.length, 1);
  assert.equal((await call('GET', '/appointments?patientId=1')).body.length, 1);
  assert.equal((await call('GET', '/appointments?doctorId=1')).body.length, 1);
  assert.equal((await call('GET', '/appointments?status=pending')).body.length, 1);
});

test('GET /appointments/:id with an unknown id returns 404', async () => {
  assert.equal((await call('GET', '/appointments/50')).status, 404);
});

test('PATCH /appointments/:id/status updates the status', async () => {
  const r = await call('PATCH', '/appointments/1/status', { status: 'CONFIRMED' });
  assert.equal(r.status, 200);
  assert.equal(r.body.status, 'CONFIRMED');
  assert.equal((await call('PATCH', '/appointments/1/status', { status: 'INVALID' })).status, 400);
});

test('DELETE /appointments/:id cancels without deleting the record', async () => {
  const r = await call('DELETE', '/appointments/1');
  assert.equal(r.status, 200);
  assert.equal(r.body.status, 'CANCELLED');
  const g = await call('GET', '/appointments/1');
  assert.equal(g.status, 200); // the record still exists
});

test('After a cancellation, the doctor is free at that time again', async () => {
  const r = await call('POST', '/appointments', { patientId: 1, doctorId: 1, dateTime: futureIso, reason: 'New visit' });
  assert.equal(r.status, 201);
});
