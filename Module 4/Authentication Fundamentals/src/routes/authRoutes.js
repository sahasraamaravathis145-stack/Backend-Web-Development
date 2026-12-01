const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');

router.post('/register', async (req, res, next) => {
  // TODO: validate, hash, persist, and return a safe 201 response.
  return authController.register(req, res, next);
});

router.post('/login', async (req, res, next) => {
  // TODO: verify credentials and return the required generic failure response.
  return authController.login(req, res, next);
});

module.exports = router;