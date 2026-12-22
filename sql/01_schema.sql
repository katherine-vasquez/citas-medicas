-- =====================================================================
-- Database structure (MySQL 8)
-- Equivalent to the Prisma migrations (backend/prisma/migrations).
-- =====================================================================
CREATE DATABASE IF NOT EXISTS medical_appointments CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE medical_appointments;

CREATE TABLE patients (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  fullName   VARCHAR(120) NOT NULL,
  document   VARCHAR(20)  NOT NULL UNIQUE,
  email      VARCHAR(120) NOT NULL UNIQUE,
  phone      VARCHAR(20)  NOT NULL,
  createdAt  DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
);

CREATE TABLE doctors (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  fullName   VARCHAR(120) NOT NULL,
  specialty  VARCHAR(80)  NOT NULL,
  email      VARCHAR(120) NOT NULL UNIQUE,
  createdAt  DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
);

CREATE TABLE appointments (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  patientId  INT          NOT NULL,
  doctorId   INT          NOT NULL,
  dateTime   DATETIME(3)  NOT NULL,
  reason     VARCHAR(255) NOT NULL,
  status     ENUM('PENDING','CONFIRMED','COMPLETED','CANCELLED') NOT NULL DEFAULT 'PENDING',
  createdAt  DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updatedAt  DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  CONSTRAINT fk_appointments_patient FOREIGN KEY (patientId) REFERENCES patients(id),
  CONSTRAINT fk_appointments_doctor  FOREIGN KEY (doctorId)  REFERENCES doctors(id),
  INDEX idx_doctor_datetime (doctorId, dateTime),
  INDEX idx_patient (patientId)
);
