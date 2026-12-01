
const bcrypt = require('bcryptjs');
const userRepository = require('../repositories/userRepository');

const BCRYPT_COST = Number(process.env.BCRYPT_COST || 12);
const dummyPasswordHash = bcrypt.hash(
  'dummy-password-not-used',
  BCRYPT_COST
);

const INVALID_CREDENTIALS = {
  code: 'INVALID_CREDENTIALS',
  message: 'Invalid email or password'
};

function validateRegistration({ name, email, password }) {
  if (
    typeof name !== 'string' || !name.trim() ||
    typeof email !== 'string' || !email.trim() ||
    typeof password !== 'string' || !password.trim()
  ) {
    const error = new Error('Name, email, and password are required');
    error.status = 400;
    error.code = 'VALIDATION_ERROR';
    throw error;
  }
}

function validateLogin({ email, password }) {
  if (
    typeof email !== 'string' || !email.trim() ||
    typeof password !== 'string' || !password.trim()
  ) {
    const error = new Error('Email and password are required');
    error.status = 400;
    error.code = 'VALIDATION_ERROR';
    throw error;
  }
}

function safeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email
  };
}

async function register({ name, email, password }) {
  validateRegistration({ name, email, password });

  const normalizedEmail = email.trim().toLowerCase();
  const existingUser = await userRepository.findByEmail(normalizedEmail);

  if (existingUser) {
    const error = new Error('An account with this email already exists');
    error.status = 409;
    error.code = 'EMAIL_EXISTS';
    throw error;
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_COST);

  let user;

try {
  user = await userRepository.createUser({
    name: name.trim(),
    email: normalizedEmail,
    passwordHash
  });
} catch (error) {
  if (error.code === 'P2002') {
    const duplicateError = new Error(
      'An account with this email already exists'
    );
    duplicateError.status = 409;
    duplicateError.code = 'EMAIL_EXISTS';
    throw duplicateError;
  }

  throw error;
}

return safeUser(user);
}

async function login({ email, password }) {
  validateLogin({ email, password });

  const normalizedEmail = email.trim().toLowerCase();
  const user = await userRepository.findByEmail(normalizedEmail);

  if (!user) {
  await bcrypt.compare(password, await dummyPasswordHash);

  const error = new Error(INVALID_CREDENTIALS.message);
  error.status = 401;
  error.code = INVALID_CREDENTIALS.code;
  throw error;
}

  const validPassword = await bcrypt.compare(password, user.passwordHash);

  if (!validPassword) {
    const error = new Error(INVALID_CREDENTIALS.message);
    error.status = 401;
    error.code = INVALID_CREDENTIALS.code;
    throw error;
  }

  return safeUser(user);
}

module.exports = {
  register,
  login
};
