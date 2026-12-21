import type { InferSchemaType, Types } from "mongoose";
import type { MagicLinkSchema } from "../models/magicLink.model.js";

export type MagicLink = InferSchemaType<typeof MagicLinkSchema>;