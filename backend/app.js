import express from 'express'
import movies from "./routes/movies.js";
import users from "./routes/users.js";
import comments from "./routes/comments.js";
import db from "./db/config.js";
import { createDetailsRouter } from "./routes/details.js";
const app = express()
const port = 3000



app.use(express.json());

// Load the /movies routes
app.use("/movies", movies);

// Load the /users routes
app.use("/users", users);

// Load the /users routes
app.use("/comments", comments);

// Additive read-only routes for the 2026 frontend reconstruction.
app.use("/details", createDetailsRouter(db));

app.listen(port, "127.0.0.1", () => {
	console.log(`backend listening on port ${port}`)
})
