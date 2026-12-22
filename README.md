# Movie Database — ADAD

An academic group project for the Data Storage in Distributed Environments (ADAD) course, MSc in Telecommunications and Computer Engineering at Iscte – Instituto Universitário de Lisboa, 2023/2024. The project explores document-oriented data storage and analytics using Node.js, Express, MongoDB and React.

The original backend was recovered. The complete original React source could not be located, so the frontend in this repository was **reconstructed in December 2026** using the surviving screenshots, code captures and API. Historical screenshots are retained separately; the new interface and example dataset are not presented as the original 2023 implementation.

## Application

The reconstructed frontend supports:

- Movie and user catalogues with search, genre filtering and responsive cards.
- Movie details, average rating, rating counts and comments.
- User profiles and five highest-rated movies, with a confirmed delete action.
- Ranking views for average ratings, rating counts and five-star ratings.
- A self-contained, fictitious **demo mode**, or a local API mode connected to the Express/MongoDB backend.

## Reconstructed frontend

![Reconstructed movie catalogue with fictitious demo data](docs/screenshots/rebuilt-catalogue.png)

[Movie details and comments](docs/screenshots/rebuilt-movie-detail.png) · [User profile and top ratings](docs/screenshots/rebuilt-user-detail.png)

## Architecture

```mermaid
flowchart LR
    UI[React frontend] -->|Local API mode / HTTP| API[Express REST API]
    API --> DB[(MongoDB)]
    UI -->|Demo mode| Fixtures[Fictitious in-memory records]
```

The recovered backend implements CRUD routes for movies, users and comments, and aggregation pipelines for ratings, genres, user and occupation statistics. Two additive read-only endpoints supply the joined detail records needed by the reconstructed frontend. The original route logic remains intact.

## Historical implementation

The following screenshots show the **original** academic project.

![Original movie catalogue](docs/screenshots/movie-list.png)

![Original movie detail and comments](docs/screenshots/movie-detail.png)

## Repository layout

| Path | Purpose |
| --- | --- |
| [frontend/](frontend/) | Reconstructed React application, Vite build and tests |
| [backend/](backend/) | Recovered Express API plus additive read-only detail endpoints and tests |
| [backend/.env.example](backend/.env.example) | Local MongoDB configuration template |
| [examples/](examples/) | Fictitious collection examples in Extended JSON |
| [docs/screenshots/](docs/screenshots/) | Historical and reconstructed interface screenshots |

## Run the demo (no database required)

Use a supported Node.js version compatible with the pinned Vite release (Node.js 24 was used for verification).

```bash
cd frontend
npm ci
npm run dev
```

Open the URL printed by Vite (normally `http://127.0.0.1:5173`). Demo mode starts with fictitious data; deletion affects only the in-memory demo and reload resets it. No external API or database is required.

## Run with the original backend

Use a disposable local MongoDB instance, not a production or shared Atlas database. Configure the `ADADProject` database, as expected by the recovered source. Import the fictitious example records into their matching collections (using MongoDB Database Tools' Extended JSON support), for example, from the repository root:

```bash
mongoimport --uri mongodb://127.0.0.1:27017/ADADProject --collection movies --jsonArray --file examples/movies.json
mongoimport --uri mongodb://127.0.0.1:27017/ADADProject --collection users --jsonArray --file examples/users.json
mongoimport --uri mongodb://127.0.0.1:27017/ADADProject --collection comments --jsonArray --file examples/comments.json
```

Only import into a newly created test database. Then start the backend:

```bash
cd backend
npm ci
cp .env.example .env
npm start
```

Start the frontend in another terminal. Choose **Local API** in the data-source menu. Vite proxies `/api` requests to the loopback-only backend at port 3000. No wildcard CORS or public API exposure is needed.

## Selected API endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/movies`, `/users`, `/comments` | Retrieve up to 50 collection records |
| GET | `/movies/:id`, `/users/:id`, `/comments/:id` | Retrieve by ObjectId (original) |
| GET | `/details/movies/:id` | Movie information, aggregate rating, and up to 100 comments (new) |
| GET | `/details/users/:id` | User profile, average rating and five top-rated movies (new) |
| GET | `/movies/higher/:num_movies` | Movies ranked by average rating |
| GET | `/movies/ratings/:order` | Movies ranked by count (`asc` or legacy `des`) |
| GET | `/movies/star` | Movies ranked by five-star ratings |
| GET | `/movies/top/age/:min_age-:max_age` | Rating counts across an age range |
| GET | `/movies/genres/:genre_name` | Average ratings for a genre (historical query limits apply) |
| GET | `/movies/genres/:genre_name/year/:year` | Filter by genre and release year |
| GET | `/movies/users`, `/movies/occupation`, `/movies/comments` | Rating and comment aggregations |
| DELETE | `/users/:id` | Original user deletion route; requires explicit user confirmation in the frontend |

The historical API also contains POST, PUT, DELETE and derived-collection write operations. It was designed as coursework, not as a secure production API.

## Verification

```bash
cd frontend
npm ci
npm test
npm run build
cd ../backend
npm ci
npm test
```

The frontend tests verify data normalization, the fictitious catalogue, filtering, details, rankings and in-memory deletion. GitHub Actions also starts a disposable MongoDB 8.0 instance, imports the three fictitious example collections and checks the catalogue, rating and comment through the running API. The backend uses version 8 of the MongoDB Node.js driver. The backend unit tests exercise the new Express detail endpoints over HTTP using in-memory MongoDB collection doubles; they verify the requested query structure, response shapes and error statuses without contacting a database. Browser smoke checks in Chromium also passed catalogue search, detail navigation, confirmed demo deletion, rankings, local API mode with intercepted HTTP fixtures, and mobile layout without horizontal overflow or JavaScript page errors.

## Scope and limitations

- The `ADAD2023-master` version was selected because it includes additional input validation and matches the supplied backend report more closely than the alternative submission archive.
- Original route logic is preserved; the server listens on loopback only. Added read-only view endpoints and fictitious data examples. The rebuilt frontend uses new styling, local demo data and working navigation; no original frontend source or third-party assets are claimed. The blockchain transaction link visible in some code captures was not reconstructed because the required implementation was not available.
- Authentication, comprehensive input validation, correct historical error status handling and dependency hardening were not implemented to production standards. Do not deploy the recovered API publicly. The original user deletion endpoint does not cascade to related comments.
- The original database exports, dependency cache, academic report containing student identifiers, and private credentials were excluded.
- The original dataset has not been tested with the reconstructed frontend. The integration check covers only the fictitious example records. The catalogue search filters the loaded records, not the entire database.
- The team agreed to share this project as part of this portfolio. The historical screenshots document the original interface. Third-party artwork belongs to its respective owners. No additional reuse license is granted.

## Credits

Original 2023/2024 group project by Guilherme Mendes and Tomás Isidro Martins (Group 9). Recovered source and portfolio reconstruction maintained by Guilherme Mendes with AI-assisted frontend reconstruction in 2026. Individual contributions to the original project are not inferred.
