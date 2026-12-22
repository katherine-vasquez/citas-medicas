-- =====================================================================
-- Fictional data: 5 patients, 3 doctors, 5 appointments
-- =====================================================================
USE medical_appointments;

INSERT INTO patients (fullName, document, email, phone) VALUES
('Ana María Gómez',     '1001001001', 'ana.gomez@example.com',         '3001112233'),
('Luis Fernando Rojas', '1002002002', 'luis.rojas@example.com',        '3012223344'),
('Carolina Pérez',      '1003003003', 'carolina.perez@example.com',    '3023334455'),
('Andrés Castillo',     '1004004004', 'andres.castillo@example.com',   '3034445566'),
('Valentina Herrera',   '1005005005', 'valentina.herrera@example.com', '3045556677');

INSERT INTO doctors (fullName, specialty, email) VALUES
('Dr. Jorge Medina',    'General Medicine', 'jorge.medina@clinic.example.com'),
('Dr. Paula Ríos',     'Pediatrics',        'paula.rios@clinic.example.com'),
('Dr. Ricardo Salazar', 'Cardiology',      'ricardo.salazar@clinic.example.com');

INSERT INTO appointments (patientId, doctorId, dateTime, reason, status) VALUES
(1, 1, '2026-11-02 09:00:00', 'General checkup',                  'PENDING'),
(2, 3, '2026-11-02 10:00:00', 'Chest pain',                'CONFIRMED'),
(3, 2, '2026-11-03 08:30:00', 'Growth checkup',           'PENDING'),
(1, 3, '2026-11-04 11:00:00', 'Electrocardiogram results', 'PENDING'),
(4, 1, '2026-11-02 11:00:00', 'Persistent flu',                'CANCELLED');
