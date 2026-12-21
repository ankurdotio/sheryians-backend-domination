import bcrypt from "bcryptjs";
import { Schema, model } from "mongoose";

export const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 50 },
    email: { type: String, required: true, lowercase: true, trim: true, unique: true },
    password: { type: String, required: true, select: false },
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
        return bcrypt.compare(password, this.password);
      },
    },
  },
);

userSchema.pre("save", async function () {
  if (this.isModified("password")) {
    this.password = await bcrypt.hash(this.password, 10);
  }
});

export const UserModel = model("User", userSchema);
