// Patients controller: receives the HTTP request, calls the service, and responds.
module.exports = (patientService) => ({
  list: async (req, res) => res.status(200).json(await patientService.list()),
  create: async (req, res) => res.status(201).json(await patientService.create(req.body)),
});
