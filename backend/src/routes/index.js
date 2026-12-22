// REST API routes.
const { Router } = require('express');

// Wraps async handlers so their errors reach the error middleware.
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

module.exports = ({ patientController, doctorController, appointmentController }) => {
  const router = Router();

  router.get('/patients', wrap(patientController.list));
  router.post('/patients', wrap(patientController.create));

  router.get('/doctors', wrap(doctorController.list));
  router.post('/doctors', wrap(doctorController.create));

  router.get('/appointments', wrap(appointmentController.list));
  router.post('/appointments', wrap(appointmentController.create));
  router.get('/appointments/:id', wrap(appointmentController.getById));
  router.patch('/appointments/:id/status', wrap(appointmentController.updateStatus));
  router.delete('/appointments/:id', wrap(appointmentController.cancel));

  return router;
};
