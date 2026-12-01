
const sessionStore = require('../session/sessionStore');
const prisma = require('../db/prisma');

// TODO: read req.signedCookies.sid, resolve the server session,
// attach identity to the request, and return generic 401 when invalid.

module.exports = async function requireSession(req, res, next) {
  try {
    const sid = req.signedCookies.sid;
    const session = sid && sessionStore.get(sid);

    if (!session) {
      return res.status(401).json({
        error: {
          code: 'AUTH_REQUIRED',
          message: 'Authentication required'
        }
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: {
        id: true,
        name: true,
        email: true
      }
    });

    if (!user) {
      sessionStore.destroy(sid);

      return res.status(401).json({
        error: {
          code: 'AUTH_REQUIRED',
          message: 'Authentication required'
        }
      });
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};
