// Business logic for appointments.
const AppError = require('../utils/AppError');
const { validateAppointment, validateStatus, parseId, STATUSES } = require('../utils/validators');

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

module.exports = ({ appointmentRepo, patientRepo, doctorRepo, notifier }) => ({
  async list(query = {}) {
    const filters = {};
    if (query.date) {
      if (!DATE_RE.test(query.date)) throw new AppError(400, 'date must use the format YYYY-MM-DD');
      filters.date = query.date;
    }
    if (query.patientId) filters.patientId = parseId(query.patientId);
    if (query.doctorId) filters.doctorId = parseId(query.doctorId);
    if (query.status) {
      const status = String(query.status).toUpperCase();
      if (!STATUSES.includes(status)) throw new AppError(400, `status must be one of: ${STATUSES.join(', ')}`);
      filters.status = status;
    }
    return appointmentRepo.findAll(filters);
  },

  async getById(rawId) {
    const id = parseId(rawId);
    const appointment = await appointmentRepo.findById(id);
    if (!appointment) throw new AppError(404, `Appointment ${id} does not exist`);
    return appointment;
  },

  async create(body) {
    const data = validateAppointment(body);

    if (!(await patientRepo.findById(data.patientId))) {
      throw new AppError(404, `Patient ${data.patientId} does not exist`);
    }
    if (!(await doctorRepo.findById(data.doctorId))) {
      throw new AppError(404, `Doctor ${data.doctorId} does not exist`);
    }
    // Business rule: a doctor cannot have two active appointments at the same time.
    if (await appointmentRepo.findDoctorConflict(data.doctorId, data.dateTime)) {
      throw new AppError(409, 'The doctor already has an appointment at that date and time');
    }

    const appointment = await appointmentRepo.create(data);
    if (notifier) notifier.send('APPOINTMENT_CREATED', appointment);
    return appointment;
  },

  async updateStatus(rawId, body) {
    const id = parseId(rawId);
    const status = validateStatus(body);
    const current = await appointmentRepo.findById(id);
    if (!current) throw new AppError(404, `Appointment ${id} does not exist`);
    if (current.status === 'CANCELLED') {
      throw new AppError(409, 'A cancelled appointment cannot change status');
    }
    const updated = await appointmentRepo.updateStatus(id, status);
    if (notifier) notifier.send('APPOINTMENT_STATUS_CHANGED', updated);
    return updated;
  },

  // Soft cancel: the record is kept and only its status changes.
  async cancel(rawId) {
    const id = parseId(rawId);
    const current = await appointmentRepo.findById(id);
    if (!current) throw new AppError(404, `Appointment ${id} does not exist`);
    if (current.status === 'CANCELLED') throw new AppError(409, 'The appointment is already cancelled');
    const cancelled = await appointmentRepo.updateStatus(id, 'CANCELLED');
    if (notifier) notifier.send('APPOINTMENT_CANCELLED', cancelled);
    return cancelled;
  },
});
