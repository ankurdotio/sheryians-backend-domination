import os from "node:os";
import app from "../app/app.js";
import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

let mongo: MongoMemoryServer | undefined;

beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    // Avoid the MongoDB driver's dynamic OS import inside Jest's VM.
    await mongoose.connect(mongo.getUri(), { runtimeAdapters: { os } });
}, 120_000); // The first run may need to download the MongoDB binary.

afterAll(async () => {
    try {
        await mongoose.disconnect();
    } finally {
        await mongo?.stop();
    }
});


describe("Notes API", () => {
    test("should create a new note", async () => {
        const response = await request(app)
            .post("/api/v1/notes")
            .send({ title: "Test Note", content: "This is a test note" });

        expect(response.status).toBe(201);
        expect(response.body).toHaveProperty("_id");
        expect(response.body.title).toBe("Test Note");
        expect(response.body.content).toBe("This is a test note");
    })

    test("Should Throw an Error for Missing Title", async () => {
        const response = await request(app)
            .post("/api/v1/notes")
            .send({ content: "This is a test note without a title" });

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty("error");
    });

    test("Should Throw an Error for Missing Content", async () => {
        const response = await request(app)
            .post("/api/v1/notes")
            .send({ title: "Test Note without content" });

        expect(response.status).toBe(400);
        expect(response.body).toHaveProperty("error");
    });


    test("Should Get all notes", async () => {
        const response = await request(app).get("/api/v1/notes");
        expect(response.status).toBe(200);
        expect(Array.isArray(response.body)).toBe(true);
    });


    test("Should Update a note", async () => {
        const createResponse = await request(app)
            .post("/api/v1/notes")
            .send({ title: "Note to Update", content: "This note will be updated" });

        const noteId = createResponse.body._id;

        const updateResponse = await request(app)
            .put(`/api/v1/notes/${noteId}`)
            .send({ title: "Updated Note", content: "This note has been updated" });

        expect(updateResponse.status).toBe(200);
        expect(updateResponse.body.title).toBe("Updated Note");
        expect(updateResponse.body.content).toBe("This note has been updated");
    });

    test("Should Delete a note", async () => {
        const createResponse = await request(app)
            .post("/api/v1/notes")
            .send({ title: "Note to Update", content: "This note will be updated" });

        const noteId = createResponse.body._id;

        const deleteResponse = await request(app).delete(`/api/v1/notes/${noteId}`);
        expect(deleteResponse.status).toBe(204);
        const getResponse = await request(app).get(`/api/v1/notes`);
        expect(getResponse.body.find((note: any) => note._id === noteId)).toBeUndefined();
    })
})