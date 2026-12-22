// Business logic for patients.
const AppError = require('../utils/AppError');
const { validatePatient } = require('../utils/validators');

module.exports = ({ patientRepo }) => ({
  list: () => patientRepo.findAll(),

  async create(body) {
    const data = validatePatient(body);
    const existing = await patientRepo.findByDocumentOrEmail(data.document, data.email);
    if (existing) throw new AppError(409, 'A patient with that document or email already exists');
    return patientRepo.create(data);
  },
});
