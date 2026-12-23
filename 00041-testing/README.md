# Notes API

A simple Express + TypeScript API that stores notes in MongoDB. Requires Node.js
22.18+ and a running MongoDB instance (local or Atlas).

## Run

```sh
npm install
cp .env.example .env
npm run dev
```

Set `MONGODB_URI` in `.env` to your MongoDB connection string. The default uses
local MongoDB. The server connects to the database before accepting requests.

Environment variables are validated in `src/config/env.ts`; the MongoDB
connection is handled in `src/config/db.ts`.

For compiled JavaScript:

```sh
npm run build
npm start
```

Check types with `npm run typecheck`.

## Tests

Run `npm test`. The integration tests start and stop their own temporary
MongoDB instance; they don't use `MONGODB_URI`. The first run may need network
access to download the MongoDB binary and can take longer than subsequent runs.

## Endpoints

| Method | Path | Description |
| --- | --- | --- |
| POST | `/notes` | Create a note |
| GET | `/notes` | Read all notes, newest first |
| PUT | `/notes/:id` | Update a note's title and content |
| DELETE | `/notes/:id` | Delete a note |

POST and PUT require JSON with both non-empty string fields:

```json
{
  "title": "Shopping",
  "content": "Buy milk"
}
```

```sh
curl -X POST http://localhost:3000/notes \
  -H 'Content-Type: application/json' \
  -d '{"title":"Shopping","content":"Buy milk"}'

curl http://localhost:3000/notes

curl -X PUT http://localhost:3000/notes/NOTE_ID \
  -H 'Content-Type: application/json' \
  -d '{"title":"Shopping","content":"Buy milk and bread"}'

curl -X DELETE http://localhost:3000/notes/NOTE_ID
```

Creation returns the saved note with status 201. Reading returns an array.
Updating returns the updated note. Deleting returns status 204 with no body.
Notes include MongoDB's `_id` and `createdAt`/`updatedAt` timestamps.

Invalid input or IDs return 400; nonexistent notes return 404. Errors return
`{"message":"..."}`. There is no authentication; every caller can access all notes.
