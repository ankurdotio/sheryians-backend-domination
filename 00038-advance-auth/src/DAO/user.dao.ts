import { UserModel } from "../models/user.model.js";
import type { RegisterInput } from "../types/user.js";

/**
 * Creates a user after the unique email index is ready.
 * @param input Validated registration details.
 * @returns The created user.
 * @throws If MongoDB rejects the write.
 */
export async function createUser(input: RegisterInput) {
  await UserModel.init();
  return UserModel.create(input);
}

/**
 * Finds a user and selects the password hash for login.
 * @param email Normalized email address.
 * @returns The matching user, or null.
 */
export async function findUserByEmail(email: string) {
  return UserModel.findOne({ email }).select("+password").exec();
}

/**
 * Looks up a user by ID.
 * @param id User ID.
 * @returns The matching user, or null.
 */
export async function findUserById(id: string) {
  return UserModel.findById(id).exec();
}
