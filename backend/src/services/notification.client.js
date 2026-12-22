// HTTP client for the notifications microservice.
// With Docker Compose it is reached on the internal network: http://notifications:4000
// If the service does not respond, the appointment is still saved.
module.exports = (baseUrl) => ({
  send(type, appointment) {
    if (!baseUrl) return;
    fetch(`${baseUrl}/notifications`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type,
        appointmentId: appointment.id,
        patient: appointment.patient?.fullName,
        doctor: appointment.doctor?.fullName,
        dateTime: appointment.dateTime,
        status: appointment.status,
      }),
      signal: AbortSignal.timeout(3000),
    }).catch((err) => console.warn(`[notifications] Could not notify: ${err.message}`));
  },
});
