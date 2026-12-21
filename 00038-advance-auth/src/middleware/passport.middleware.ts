import passport from "passport";
import { Strategy as GoogleStrategy, type Profile, type VerifyCallback } from "passport-google-oauth20";
import { UserModel } from "../models/user.model.js";

function requiredGoogleEnv(name: string): string {
  const value = process.env[name];
  if (!value?.trim()) throw new Error(`${name} is required`);
  return value;
}

passport.use(
  new GoogleStrategy(
    {
      clientID: requiredGoogleEnv("GOOGLE_CLIENT_ID"),
      clientSecret: requiredGoogleEnv("GOOGLE_CLIENT_SECRET"),
      callbackURL: requiredGoogleEnv("GOOGLE_REDIRECT_URI") ,
      scope: ["profile", "email"],
    },
    async (
      _accessToken: string,
      _refreshToken: string,
      profile: Profile,
      done: VerifyCallback,
    ) => {
      try {
        const email = profile.emails?.[0]?.value?.toLowerCase();
        if (!email) throw new Error("Google profile did not include an email address");

        let user = await UserModel.findOne({ googleId: profile.id });

        if (!user) {
          user = await UserModel.findOne({ email });
          if (user) {
            user.googleId = profile.id;
            user.avatar = profile.photos?.[0]?.value;
            await user.save();
          } else {
            user = await UserModel.create({
              googleId: profile.id,
              email,
              name: profile.displayName,
              avatar: profile.photos?.[0]?.value,
            });
          }
        }
        return done(null, user);
      } catch (err) {
        return done(err);
      }
    }
  )
);

export default passport;