# Movie Database API

A group project for the Data Storage in Distributed Environments (ADAD) course, MSc in Telecommunications and Computer Engineering at Iscte – Instituto Universitário de Lisboa, 2023/2024.

The original project paired a Node.js/Express backend with a MongoDB database and a React frontend. The recovered repository contains the backend source code and frontend screenshots; the complete frontend source was not present in the recovered archives.

## Highlights

- REST endpoints for listing, creating, retrieving, updating and deleting movies, users and comments.
- MongoDB aggregation pipelines for average movie ratings, rating counts, five-star ratings, genre filtering and user/occupation statistics.
- Nested rating documents linked to movie data through aggregation operations such as `$unwind`, `$group` and `$lookup`.
- Environment-based database connection via `DB_LINK`.

## Original frontend

These are screenshots of the original project interface, not a live demo or a reconstructed frontend.

![Movie catalogue](docs/screenshots/movie-list.png)

![Movie detail and comments](docs/screenshots/movie-detail.png)

## Repository layout

| Path | Purpose |
| --- | --- |
| `backend/app.js` | Express application and route registration |
| `backend/db/config.js` | MongoDB connection configuration |
| `backend/routes/` | Movies, users and comments endpoints |
| `backend/.env.example` | Local example configuration without credentials |
| `examples/` | Small, newly created fictitious collection examples in Extended JSON |
| `docs/screenshots/` | Selected screenshots of the historical interface |

## Selected API endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/movies`, `/users`, `/comments` | Retrieve up to 50 collection records |
| GET | `/movies/:id`, `/users/:id`, `/comments/:id` | Retrieve by ObjectId |
| GET | `/movies/higher/:num_movies` | Movies ranked by average rating |
| GET | `/movies/ratings/:order` | Movies ranked by count (`asc` or legacy `des`) |
| GET | `/movies/star` | Movies ranked by five-star ratings |
| GET | `/movies/top/age/:min_age-:max_age` | Rating counts across an age range |
| GET | `/movies/genres/:genre_name` | Average ratings for a genre (historical query limits apply) |
| GET | `/movies/genres/:genre_name/year/:year` | Filter by genre and release year |
| GET | `/movies/users`, `/movies/occupation`, `/movies/comments` | User-rating and comment aggregations |

The historical API also contains POST, PUT, DELETE and derived-collection write operations. It was designed as academic coursework, not as a secure production API.

## Running locally

Use a disposable local MongoDB instance, not a real database or a shared Atlas database. Configure a database named `ADADProject`, as expected by the recovered source.

```bash
cd backend
npm ci
cp .env.example .env
npm start
```

The development server binds to `127.0.0.1:3000` in this archive. Its database collections must exist with correctly typed IDs and rating references; import the fictitious JSON examples into the corresponding collections with an Extended JSON-aware MongoDB import tool if desired. Set `DB_LINK` to your own development database connection in the local `.env` file.

## Scope and limitations

- The `ADAD2023-master` version was selected because it includes additional input validation and matches the supplied backend report more closely than the alternative submission archive.
- Executable historical route logic is preserved. The server was changed to listen on loopback only, dataset-derived example comments were removed, and fictitious data examples and a configuration template were added.
- Authentication, comprehensive input validation, correct error status handling and dependency hardening were not implemented to production standards. Do not deploy this API publicly.
- The original database exports, dependency cache, academic report (containing student identifiers), and private credentials were excluded.
- JavaScript syntax was checked locally; an end-to-end MongoDB integration test has not yet been performed. The frontend is documented through screenshots only until the original source is recovered. Third-party visual assets and group permission need review before public release.

## Credits

Original 2023/2024 group project by Guilherme Mendes and Tomás Isidro Martins (Group 9). Recovered source and portfolio documentation maintained by Guilherme Mendes. Original package metadata is preserved; no new license is asserted.
