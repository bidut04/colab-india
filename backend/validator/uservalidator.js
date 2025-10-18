import { check } from 'express-validator';

export const registerValidation = [
  check('name')
    .notEmpty()
    .withMessage('Name is required'),

  check('email')
    .isEmail()
    .withMessage('Email must be valid'),

  check('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
];

export const validateLogin = [
  check('email')
    .isEmail()
    .withMessage('Valid email is required'),

  check('password')
    .notEmpty()
    .withMessage('Password is required'),
];
