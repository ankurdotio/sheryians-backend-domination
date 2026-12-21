import type { InferSchemaType, Types } from "mongoose";
import type { userSchema } from "../models/user.model.js";

export type User = InferSchemaType<typeof userSchema> & { _id: Types.ObjectId };
export type RegisterInput = Pick<User, "name" | "email">;
export type LoginInput = Pick<RegisterInput, "email" >;
export type PublicUser = Pick<User, "name" | "email"> & { id: string };
export type TokenPair = { accessToken: string; refreshToken: string };
export type TokenUser = Pick<PublicUser, "id" | "email">;
