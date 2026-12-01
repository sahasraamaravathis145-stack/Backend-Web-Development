
const crypto = require('crypto');

// TODO: implement create/get/destroy around an in-memory Map.
// Store opaque session id -> { userId, expiresAt }, never credentials.
// Remove expired sessions during reads.

const sessions = new Map();

const SESSION_TTL_MS = Number(process.env.SESSION_TTL_MS || 3600000);

function create(userId) {
  const id = crypto.randomUUID();
  const expiresAt = Date.now() + SESSION_TTL_MS;

  sessions.set(id, { userId, expiresAt });

  return { id, userId, expiresAt };
}

function get(id) {
  const session = sessions.get(id);

  if (!session) return null;

  if (Date.now() >= session.expiresAt) {
    sessions.delete(id);
    return null;
  }

  return session;
}

function destroy(id) {
  if (id) {
    sessions.delete(id);
  }
}

module.exports = {
  create,
  get,
  destroy
};
