// Fictional data: 5 patients, 3 doctors, and 5 appointments. Inserted only if the database is empty.
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  if ((await prisma.patient.count()) > 0) {
    console.log('[seed] The database already has data, skipping.');
    return;
  }

  await prisma.patient.createMany({
    data: [
      { fullName: 'Ana María Gómez', document: '1001001001', email: 'ana.gomez@example.com', phone: '3001112233' },
      { fullName: 'Luis Fernando Rojas', document: '1002002002', email: 'luis.rojas@example.com', phone: '3012223344' },
      { fullName: 'Carolina Pérez', document: '1003003003', email: 'carolina.perez@example.com', phone: '3023334455' },
      { fullName: 'Andrés Castillo', document: '1004004004', email: 'andres.castillo@example.com', phone: '3034445566' },
      { fullName: 'Valentina Herrera', document: '1005005005', email: 'valentina.herrera@example.com', phone: '3045556677' },
    ],
  });

  await prisma.doctor.createMany({
    data: [
      { fullName: 'Dr. Jorge Medina', specialty: 'General Medicine', email: 'jorge.medina@clinic.example.com' },
      { fullName: 'Dr. Paula Ríos', specialty: 'Pediatrics', email: 'paula.rios@clinic.example.com' },
      { fullName: 'Dr. Ricardo Salazar', specialty: 'Cardiology', email: 'ricardo.salazar@clinic.example.com' },
    ],
  });

  await prisma.appointment.createMany({
    data: [
      { patientId: 1, doctorId: 1, dateTime: new Date('2026-11-02T14:00:00Z'), reason: 'General checkup', status: 'PENDING' },
      { patientId: 2, doctorId: 3, dateTime: new Date('2026-11-02T15:00:00Z'), reason: 'Chest pain', status: 'CONFIRMED' },
      { patientId: 3, doctorId: 2, dateTime: new Date('2026-11-03T13:30:00Z'), reason: 'Growth checkup', status: 'PENDING' },
      { patientId: 1, doctorId: 3, dateTime: new Date('2026-11-04T16:00:00Z'), reason: 'Electrocardiogram results', status: 'PENDING' },
      { patientId: 4, doctorId: 1, dateTime: new Date('2026-11-02T16:00:00Z'), reason: 'Persistent flu', status: 'CANCELLED' },
    ],
  });

  console.log('[seed] Sample data inserted.');
}

main()
  .catch((e) => {
    console.error('[seed] Error:', e.message);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
