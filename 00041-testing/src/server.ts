import { app } from "./app/app.js";
import { connectDB } from "./config/db.js";
import { env } from "./config/env.js";

await connectDB();

app.listen(env.port, () => {
  console.log(`Server running at http://localhost:${env.port}`);
}).on("error", (error) => {
  console.error("Server failed to start:", error);
  process.exit(1);
});
