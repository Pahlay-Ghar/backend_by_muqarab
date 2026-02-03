# Pehlay Ghar Backend

This is the complete backend for the Pehlay Ghar real estate platform, built with Node.js, Express, TypeScript, and PostgreSQL (PostGIS).

## Prerequisites

To run this project, you must have the following installed on your system:

1.  **Node.js** (v18 or higher)
2.  **Docker Desktop** (Required for the Database and Search Engine)
    *   Download and install from: [https://www.docker.com/products/docker-desktop/](https://www.docker.com/products/docker-desktop/)
    *   After installing, start Docker Desktop and ensure it is running in the background.

## Setup Instructions

1.  **Install Dependencies**
    ```bash
    npm install
    ```

2.  **Start Infrastructure**
    This command starts PostgreSQL (with PostGIS), Redis, and Meilisearch in the background.
    ```bash
    docker-compose up -d
    ```

3.  **Setup Database Schema**
    This runs the Prisma migrations to create tables in the database.
    ```bash
    npx prisma migrate dev --name init
    ```

4.  **Start the Server**
    ```bash
    npm run dev
    ```
    The server will start at `http://localhost:3000`.

## API Endpoints

-   **Health Check**: `GET /health`
-   **Auth**:
    -   `POST /api/auth/register` (Body: email, phone, password, name)
    -   `POST /api/auth/login` (Body: email, password)
-   **Properties**:
    -   `POST /api/properties` (Auth Required)
    -   `GET /api/properties/search?lat=...&lng=...&radius=10`

## Project Structure

-   `src/server.ts`: Application entry point.
-   `src/modules/`: Contains business logic for Auth, Users, and Properties.
-   `prisma/schema.prisma`: Database schema definition.
-   `docker-compose.yml`: Infrastructure configuration.
