// Business logic for doctors.
const AppError = require('../utils/AppError');
const { validateDoctor } = require('../utils/validators');

module.exports = ({ doctorRepo }) => ({
  list: () => doctorRepo.findAll(),

  async create(body) {
    const data = validateDoctor(body);
    if (await doctorRepo.findByEmail(data.email)) {
      throw new AppError(409, 'A doctor with that email already exists');
    }
    return doctorRepo.create(data);
  },
});
