
const express = require('express');
const bcrypt = require('bcryptjs');
const prisma = require('../db/prisma');
const sessionStore = require('../session/sessionStore');
const requireSession = require('../middleware/requireSession');

const router = express.Router();

const SESSION_TTL_MS = Number(process.env.SESSION_TTL_MS || 3600000);

// TODO: validate credentials, create a server session, and set signed `sid` cookie.
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    if (
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        error: { code: 'INVALID_INPUT', message: 'Email and password are required' }
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail }
    });

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({
        error: {
          code: 'INVALID_CREDENTIALS',
          message: 'Invalid email or password'
        }
      });
    }

    const session = sessionStore.create(user.id);

    res.cookie('sid', session.id, {
      httpOnly: true,
      secure: process.env.COOKIE_SECURE === 'true',
      sameSite: 'lax',
      signed: true,
      path: '/',
      maxAge: SESSION_TTL_MS
    });

    return res.status(200).json({
      data: {
        id: user.id,
        name: user.name,
        email: user.email
      }
    });
  } catch (error) {
    next(error);
  }
});

// TODO: resolve signed cookie through the server-side session store.
router.get('/me', requireSession, (req, res) => {
  return res.status(200).json({ data: req.user });
});

// TODO: destroy server session and clear cookie using matching options.
router.post('/logout', (req, res) => {
  const sid = req.signedCookies.sid;

  if (sid) {
    sessionStore.destroy(sid);
  }

  res.clearCookie('sid', {
    httpOnly: true,
    secure: process.env.COOKIE_SECURE === 'true',
    sameSite: 'lax',
    signed: true,
    path: '/'
  });

  return res.status(204).send();
});

module.exports = router;
