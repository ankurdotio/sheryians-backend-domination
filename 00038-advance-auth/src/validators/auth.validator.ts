import { body,query } from "express-validator";

/** Validates and normalizes registration input. */
export const registerValidator = [
  body("name").isString().withMessage("Enter a name").bail().trim()
    .isLength({ min: 2, max: 50 }).withMessage("Name must contain 2 to 50 characters"),
  body("email").isString().withMessage("Enter a valid email address").bail().trim()
    .isEmail().withMessage("Enter a valid email address").bail().toLowerCase(),
  body("password").isString().withMessage("Enter a password").bail()
    .isLength({ min: 8 }).withMessage("Password must contain at least 8 characters").bail()
    .matches(/^(?=[\s\S]*[A-Za-z])(?=[\s\S]*[0-9])/)
    .withMessage("Password must contain a letter and a number").bail()
    .isByteLength({ max: 72 }).withMessage("Password must not exceed 72 bytes"),
];

/** Validates login input without distinguishing invalid fields to the client. */
export const magicLinkValidator = [
  body("email").isString().bail().trim().isEmail().bail().toLowerCase(),
];


export const magicLinkVerifyValidator = [
  query("token").isString().withMessage("Token is required").bail().trim()
];
