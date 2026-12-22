// Data access for patients (repositories are the only layer that knows Prisma).
module.exports = (prisma) => ({
  findAll: () => prisma.patient.findMany({ orderBy: { id: 'asc' } }),
  findById: (id) => prisma.patient.findUnique({ where: { id } }),
  findByDocumentOrEmail: (document, email) =>
    prisma.patient.findFirst({ where: { OR: [{ document }, { email }] } }),
  create: (data) => prisma.patient.create({ data }),
});
