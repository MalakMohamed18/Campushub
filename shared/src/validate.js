
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateRequest(b = {}) {
  const e = {};
  if (!b.name || b.name.trim().length < 2) e.name = 'errors.nameShort';
  if (!EMAIL.test(b.email || '')) e.email = 'errors.emailBad';
  if (!b.serviceId || !Number.isInteger(Number(b.serviceId))) e.serviceId = 'errors.service';
  if (!['weekday', 'weekend', 'anytime'].includes(b.when)) e.when = 'errors.when';
  if (!b.message || b.message.trim().length < 10) e.message = 'errors.messageShort';
  if (b.message && b.message.length > 500) e.message = 'errors.messageLong';
  return e;
}

export function validateOffer(b = {}) {
  const e = {};
  if (!b.title || b.title.trim().length < 5) e.title = 'errors.titleShort';
  if (!b.serviceId) e.serviceId = 'errors.service';
  if (!b.zone) e.zone = 'errors.zone';
  if (!(Number(b.price) > 0)) e.price = 'errors.price';
  if (!b.description || b.description.trim().length < 15) e.description = 'errors.descShort';
  return e;
}

export function validateContact(b = {}) {
  const e = {};
  if (!b.name || b.name.trim().length < 2) e.name = 'errors.name';
  if (!EMAIL.test(b.email || '')) e.email = 'errors.emailBad';
  if (!b.message || b.message.trim().length < 10) e.message = 'errors.messageShort';
  return e;
}
