// Input validation. Throws AppError 400 with the details of each field.
const AppError = require('./AppError');

const STATUSES = ['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const isNonEmptyString = (v) => typeof v === 'string' && v.trim().length > 0;

function fail(errors) {
  if (errors.length) throw new AppError(400, 'Invalid data', errors);
}

function validatePatient(body = {}) {
  const errors = [];
  if (!isNonEmptyString(body.fullName)) errors.push('fullName is required');
  if (!isNonEmptyString(body.document)) errors.push('document is required');
  if (!isNonEmptyString(body.email) || !EMAIL_RE.test(body.email)) errors.push('email is not valid');
  if (!isNonEmptyString(body.phone)) errors.push('phone is required');
  fail(errors);
  return {
    fullName: body.fullName.trim(),
    document: body.document.trim(),
    email: body.email.trim().toLowerCase(),
    phone: body.phone.trim(),
  };
}

function validateDoctor(body = {}) {
  const errors = [];
  if (!isNonEmptyString(body.fullName)) errors.push('fullName is required');
  if (!isNonEmptyString(body.specialty)) errors.push('specialty is required');
  if (!isNonEmptyString(body.email) || !EMAIL_RE.test(body.email)) errors.push('email is not valid');
  fail(errors);
  return {
    fullName: body.fullName.trim(),
    specialty: body.specialty.trim(),
    email: body.email.trim().toLowerCase(),
  };
}

function validateAppointment(body = {}) {
  const errors = [];
  const patientId = Number(body.patientId);
  const doctorId = Number(body.doctorId);
  const dateTime = new Date(body.dateTime);
  if (!Number.isInteger(patientId) || patientId <= 0) errors.push('patientId is required (positive integer)');
  if (!Number.isInteger(doctorId) || doctorId <= 0) errors.push('doctorId is required (positive integer)');
  if (!body.dateTime || Number.isNaN(dateTime.getTime())) errors.push('dateTime is required (ISO 8601 format)');
  else if (dateTime.getTime() < Date.now()) errors.push('dateTime cannot be in the past');
  if (!isNonEmptyString(body.reason)) errors.push('reason is required');
  fail(errors);
  return { patientId, doctorId, dateTime, reason: body.reason.trim() };
}

function validateStatus(body = {}) {
  const status = typeof body.status === 'string' ? body.status.toUpperCase() : '';
  if (!STATUSES.includes(status)) {
    throw new AppError(400, 'Invalid data', [`status must be one of: ${STATUSES.join(', ')}`]);
  }
  return status;
}

function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) throw new AppError(400, 'id must be a positive integer');
  return id;
}

module.exports = { validatePatient, validateDoctor, validateAppointment, validateStatus, parseId, STATUSES };
