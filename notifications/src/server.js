// Notifications microservice for medical appointments.
// Receives events from the backend (appointment created, status changed, cancelled)
// and builds the message for the patient. It does not send emails or SMS:
// messages are logged to the console and kept in memory.
// No external dependencies, only the built-in Node.js http module.
const http = require('node:http');

const PORT = Number(process.env.PORT) || 4000;
const notifications = [];

const MESSAGES = {
  APPOINTMENT_CREATED: (n) => `Hello ${n.patient}, your appointment with ${n.doctor} is booked for ${n.dateTime}.`,
  APPOINTMENT_STATUS_CHANGED: (n) => `Hello ${n.patient}, the status of your appointment #${n.appointmentId} is now ${n.status}.`,
  APPOINTMENT_CANCELLED: (n) => `Hello ${n.patient}, your appointment #${n.appointmentId} with ${n.doctor} was cancelled.`,
};

function send(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => { raw += chunk; });
    req.on('end', () => {
      try { resolve(raw ? JSON.parse(raw) : {}); } catch { reject(new Error('Invalid JSON')); }
    });
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'GET' && req.url === '/health') return send(res, 200, { status: 'ok', service: 'notifications' });

  if (req.method === 'GET' && req.url === '/notifications') return send(res, 200, notifications);

  if (req.method === 'POST' && req.url === '/notifications') {
    try {
      const event = await readBody(req);
      const build = MESSAGES[event.type];
      if (!build || !event.appointmentId) return send(res, 400, { error: 'type and appointmentId are required' });
      const notification = { id: notifications.length + 1, ...event, message: build(event), sentAt: new Date().toISOString() };
      notifications.push(notification);
      console.log(`[notification] ${notification.message}`);
      return send(res, 201, notification);
    } catch (err) {
      return send(res, 400, { error: err.message });
    }
  }

  return send(res, 404, { error: 'Route not found' });
});

server.listen(PORT, () => console.log(`[notifications] Listening on port ${PORT}`));

process.on('SIGTERM', () => server.close(() => process.exit(0)));
