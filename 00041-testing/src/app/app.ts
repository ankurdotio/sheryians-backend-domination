import express from "express";
import type { ErrorRequestHandler, RequestHandler } from "express";
import mongoose from "mongoose";
import { Note } from "../models/note.model.js";

const app = express();

app.use(express.json());

const validateNote: RequestHandler = (req, res, next) => {
  const body: unknown = req.body;

  if (
    typeof body !== "object" ||
    body === null ||
    !("title" in body) ||
    typeof body.title !== "string" ||
    !body.title.trim() ||
    !("content" in body) ||
    typeof body.content !== "string" ||
    !body.content.trim()
  ) {
    res.status(400).json({ message: "title and content must be non-empty strings" });
    return;
  }

  next();
};

app.param("id", (_req, res, next, id: string) => {
  if (!mongoose.isObjectIdOrHexString(id)) {
    res.status(400).json({ message: "Invalid note ID" });
    return;
  }

  next();
});

app.post("/notes", validateNote, async (req, res) => {
  const note = await Note.create({
    title: req.body.title,
    content: req.body.content,
  });
  res.status(201).json(note);
});

app.get("/notes", async (_req, res) => {
  const notes = await Note.find().sort({ createdAt: -1 });
  res.json(notes);
});

app.put("/notes/:id", validateNote, async (req, res) => {
  const note = await Note.findByIdAndUpdate(
    req.params.id,
    { $set: { title: req.body.title, content: req.body.content } },
    { returnDocument: "after", runValidators: true },
  );

  if (!note) {
    res.status(404).json({ message: "Note not found" });
    return;
  }

  res.json(note);
});

app.delete("/notes/:id", async (req, res) => {
  const note = await Note.findByIdAndDelete(req.params.id);

  if (!note) {
    res.status(404).json({ message: "Note not found" });
    return;
  }

  res.status(204).send();
});

app.use((_req, res) => {
  res.status(404).json({ message: "Route not found" });
});

const errorHandler: ErrorRequestHandler = (error: unknown, _req, res, _next) => {
  if (error instanceof mongoose.Error.ValidationError) {
    res.status(400).json({ message: error.message });
    return;
  }

  if (
    error instanceof Error &&
    "status" in error &&
    typeof error.status === "number" &&
    error.status >= 400 &&
    error.status < 500
  ) {
    res.status(error.status).json({ message: error.message });
    return;
  }

  console.error(error);
  res.status(500).json({ message: "Internal server error" });
};

app.use(errorHandler);


export default app;