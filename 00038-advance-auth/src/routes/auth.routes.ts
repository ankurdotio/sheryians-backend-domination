import { Router } from "express";
import { login, logout, me, refresh, register } from "../controller/auth.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { loginValidator, registerValidator } from "../validators/auth.validator.js";
import passport from "../middleware/passport.middleware.js";

export const authRouter = Router();

authRouter.post("/register", registerValidator, validate, register);
authRouter.post("/login", loginValidator, login);
authRouter.post("/refresh", refresh);
authRouter.post("/logout", logout);
authRouter.get("/me", requireAuth, me);


/**
 * GET /api/v1/auth/google
 */
authRouter.get("/google",
  passport.authenticate("google", { scope: ["profile", "email"] })
);

/**
 * GET http://localhost:3000/api/v1/auth/google/callback
 */

authRouter.get("/google/callback",
    passport.authenticate("google", { 
        failureRedirect: "/login",
        session: false
     }),
    (req, res) => {
      res.status(200).json(req.user)
    }
)
