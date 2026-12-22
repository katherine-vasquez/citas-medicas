-- =====================================================================
-- Common queries and the overlap trigger
-- =====================================================================
USE medical_appointments;

-- All patients
SELECT id, fullName, document, email, phone FROM patients;

-- All doctors and their specialties
SELECT id, fullName, specialty FROM doctors ORDER BY specialty;

-- Appointments on a specific date (November 2, 2026)
SELECT a.id, a.dateTime, p.fullName AS patient, d.fullName AS doctor, a.reason, a.status
FROM appointments a
INNER JOIN patients p ON p.id = a.patientId
INNER JOIN doctors  d ON d.id = a.doctorId
WHERE DATE(a.dateTime) = '2026-11-02'
ORDER BY a.dateTime;

-- Appointments for one patient (document 1001001001)
SELECT a.id, a.dateTime, d.fullName AS doctor, d.specialty, a.reason, a.status
FROM appointments a
INNER JOIN patients p ON p.id = a.patientId
INNER JOIN doctors  d ON d.id = a.doctorId
WHERE p.document = '1001001001'
ORDER BY a.dateTime;

-- Appointments for one doctor (id 1)
SELECT a.id, a.dateTime, p.fullName AS patient, a.reason, a.status
FROM appointments a
INNER JOIN patients p ON p.id = a.patientId
WHERE a.doctorId = 1
ORDER BY a.dateTime;

-- Pending appointments
SELECT a.id, a.dateTime, p.fullName AS patient, d.fullName AS doctor, a.reason
FROM appointments a
INNER JOIN patients p ON p.id = a.patientId
INNER JOIN doctors  d ON d.id = a.doctorId
WHERE a.status = 'PENDING'
ORDER BY a.dateTime;

-- Prevents two appointments with the same doctor at the same time.
-- This trigger is optional: the API also checks it in the service layer.
-- CANCELLED appointments do not block the time slot.
DELIMITER $$
CREATE TRIGGER trg_appointments_no_overlap
BEFORE INSERT ON appointments
FOR EACH ROW
BEGIN
  IF EXISTS (
    SELECT 1 FROM appointments
    WHERE doctorId = NEW.doctorId
      AND dateTime = NEW.dateTime
      AND status <> 'CANCELLED'
  ) THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'The doctor already has an appointment at that date and time';
  END IF;
END$$
DELIMITER ;

-- To test it (this insert must fail with the trigger message):
-- INSERT INTO appointments (patientId, doctorId, dateTime, reason)
-- VALUES (5, 1, '2026-11-02 09:00:00', 'Overlap test');
