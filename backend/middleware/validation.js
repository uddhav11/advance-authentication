const { body, validationResult } = require("express-validator");
const validator = require("validator");

const validateRegistration = [
  body("email")
    .isEmail()
    .normalizeEmail()
    .withMessage("valid email is required"),
  body("password")
    .isLength({ min: 8 })
    .withMessage("password must be atleast of 8 characters")
    .matches(/^(?=.*[a-z])(?=.*\d)(?=.*[@$!%*?&])[a-zA-Z\d@$!%*?&]/)
    .withMessage(
      "Password must contain Uppercase, Lowercase, number and special character"
    ),
  body("firstName")
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage("Firstname is required"),
  body("lastName")
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage("Lastname is required"),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array() });
    }
    next();
  },
];

const validateLogin = [
  body("email").isEmail().normalizeEmail(),
  body("password").isLength({ min: 1 }),
  (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array() });
    }
    next();
  },
];

const sanatizeInput = (req, res, next) => {
  if (req.body) {
    Object.keys(req.body).forEach((key) => {
      if (typeof req.body[key] == "string") {
        req.body[key] = validator.escape(req.body[key]);
      }
    });
  }
  next();
};

module.exports = {
  validateLogin,
  validateRegistration,
  sanatizeInput,
};
