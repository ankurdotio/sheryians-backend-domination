import bcrypt from "bcryptjs";
import { Schema, model } from "mongoose";

export const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 50 },
    email: { type: String, required: true, lowercase: true, trim: true, unique: true },
    password: { type: String, select: false },
    googleId: { type: String, unique: true, sparse: true },
    avatar: { type: String },
  },
  {
    timestamps: true,
    methods: {
      /**
       * Compares a candidate password against the selected bcrypt hash.
       * @param password Plaintext password to verify.
       * @returns Whether the password matches.
       */
      comparePassword(password: string): Promise<boolean> {
        return this.password ? bcrypt.compare(password, this.password) : Promise.resolve(false);
      },
    },
  },
);

userSchema.pre("save", async function () {
  const password = this.password;
  if (this.isModified("password") && password) {
    this.password = await bcrypt.hash(password, 10);
  }
});

export const UserModel = model("User", userSchema);
