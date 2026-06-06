# Weather History & Analytics API

A production-style backend service built with **NestJS**, **TypeScript**, **MongoDB**, and **Mongoose** for checking current weather by city, storing request history, and calculating weather analytics using MongoDB aggregation pipelines.

The application integrates with **Open-Meteo Geocoding API** and **Open-Meteo Forecast API**, normalizes external API responses into clean client-facing DTOs, and provides a compact REST API for weather tracking and statistics.

---

## Overview

This project implements a backend API that allows users to:

- check current weather for a specific city;
- resolve city coordinates through an external geocoding provider;
- fetch live weather data from Open-Meteo;
- store every weather check in MongoDB;
- retrieve historical weather checks;
- calculate statistical insights such as minimum, maximum, and average values.

The system is designed around a single feature module, `WeatherModule`, while keeping the codebase clean, compact, and strongly typed.

---

## Tech Stack


| Category     | Technology                         |
| ------------ | ---------------------------------- |
| Runtime      | Node.js                            |
| Framework    | NestJS                             |
| Language     | TypeScript                         |
| Database     | MongoDB                            |
| ODM          | Mongoose                           |
| Validation   | class-validator, class-transformer |
| External API | Open-Meteo                         |
| Code Quality | ESLint, Prettier                   |


---

## Key Features

### Weather Check

Accepts a city name, resolves geographic coordinates, fetches current weather metrics, stores the result in MongoDB, and returns a normalized response.

### Request History

Provides access to previously checked cities with optional filtering by city name and configurable result limits.

### Weather Analytics

Uses MongoDB Aggregation Pipeline to calculate weather statistics directly on the database level.

### DTO Validation

Validates request bodies and query parameters before they reach the business logic layer.

### Error Handling

Uses idiomatic NestJS exceptions to return clear HTTP responses for invalid input, missing cities, unavailable external services, and internal errors.

### Strict TypeScript Codebase

The project follows strict typing practices and avoids unsafe `any` usage in application logic.

---

## Project Structure

```text
src/
├── weather/
│   ├── dto/
│   │   ├── check-weather.dto.ts
│   │   └── weather-history-query.dto.ts
│   ├── schemas/
│   │   └── weather-check.schema.ts
│   ├── weather.controller.ts
│   ├── weather.module.ts
│   └── weather.service.ts
├── app.module.ts
└── main.ts
```

---

## API Endpoints


| Method | Endpoint               | Description                                             |
| ------ | ---------------------- | ------------------------------------------------------- |
| POST   | `/weather/check`       | Checks current weather for a city and saves the request |
| GET    | `/weather/history`     | Returns weather check history                           |
| GET    | `/weather/stats/:city` | Returns aggregated statistics for a specific city       |


---

## Endpoint Details

### 1. Check Weather for a City

```http
POST /weather/check
```

Request body:

```json
{
  "city": "Kyiv"
}
```

The endpoint performs the following actions:

1. Accepts the city name from the request body.
2. Resolves the city coordinates using Open-Meteo Geocoding API.
3. Returns `404 Not Found` if the city cannot be found.
4. Fetches current weather data using Open-Meteo Forecast API.
5. Saves the normalized weather check result to MongoDB.
6. Returns a clean client-facing response.

Example response:

```json
{
  "city": "Kyiv",
  "country": "Ukraine",
  "latitude": 50.4547,
  "longitude": 30.5238,
  "temperature": 21.4,
  "windSpeed": 12.2,
  "weatherCode": 3,
  "checkedAt": "2026-06-04T10:00:00.000Z"
}
```

The API does not return the full raw response from the external Open-Meteo API. Only the normalized data required by the client is returned.

---

### 2. Retrieve Weather History

```http
GET /weather/history
```

Supported query parameters:

```text
?city=Kyiv
?limit=10
```

The endpoint returns the latest saved weather checks.

Requirements:

- if `city` is provided, the history is filtered by city name;
- if `limit` is not provided, the default value is `10`;
- results are sorted from newest to oldest;
- `limit` must be between `1` and `50`.

Example request:

```bash
curl -X GET "http://localhost:3000/weather/history?city=Kyiv&limit=10"
```

Example response:

```json
[
  {
    "id": "665f1c...",
    "city": "Kyiv",
    "country": "Ukraine",
    "temperature": 21.4,
    "windSpeed": 12.2,
    "weatherCode": 3,
    "checkedAt": "2026-06-04T10:00:00.000Z"
  }
]
```

---

### 3. Get Weather Statistics for a City

```http
GET /weather/stats/:city
```

The endpoint returns aggregated statistics based on saved weather checks for a specific city.

The statistics are calculated using MongoDB Aggregation Pipeline.

Example request:

```bash
curl -X GET "http://localhost:3000/weather/stats/Kyiv"
```

Example response:

```json
{
  "city": "Kyiv",
  "checksCount": 5,
  "averageTemperature": 20.8,
  "minTemperature": 18.1,
  "maxTemperature": 24.3,
  "averageWindSpeed": 10.4
}
```

If there are no saved weather checks for the requested city, the API returns `404 Not Found`.

---

## Getting Started

### 1. Clone the Repository

```bash
git clone <repository-url>
cd <project-folder>
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the project root:

```bash
cp .env.example .env
```

Add your MongoDB connection string:

```env
PORT=3000
MONGODB_URI=your_mongodb_connection_string_here
```

If you need access to the cloud testing database, contact the repository owner (voinvitalik7@gmail.com) directly.

### 4. Start the Development Server

```bash
npm run start:dev
```

The API will be available at:

```text
http://localhost:3000
```

---

## Quick API Testing

You can test the API using cURL, Postman, Insomnia, or any other HTTP client.

---

### Check Weather for a City

```bash
curl -X POST http://localhost:3000/weather/check \
-H "Content-Type: application/json" \
-d '{"city": "Kyiv"}'
```

Example response:

```json
{
  "city": "Kyiv",
  "country": "Ukraine",
  "latitude": 50.4547,
  "longitude": 30.5238,
  "temperature": 21.4,
  "windSpeed": 12.2,
  "weatherCode": 3,
  "checkedAt": "2026-06-04T10:00:00.000Z"
}
```

---

### Retrieve Weather History

```bash
curl -X GET "http://localhost:3000/weather/history?city=Kyiv&limit=10"
```

Query parameters:


| Parameter | Type   | Required | Description                                         |
| --------- | ------ | -------- | --------------------------------------------------- |
| `city`    | string | No       | Filters history by city name                        |
| `limit`   | number | No       | Limits the number of returned records, from 1 to 50 |


Example response:

```json
[
  {
    "id": "665f1c...",
    "city": "Kyiv",
    "country": "Ukraine",
    "temperature": 21.4,
    "windSpeed": 12.2,
    "weatherCode": 3,
    "checkedAt": "2026-06-04T10:00:00.000Z"
  }
]
```

---

### Get Weather Statistics

```bash
curl -X GET "http://localhost:3000/weather/stats/Kyiv"
```

Example response:

```json
{
  "city": "Kyiv",
  "checksCount": 5,
  "averageTemperature": 20.8,
  "minTemperature": 18.1,
  "maxTemperature": 24.3,
  "averageWindSpeed": 10.4
}
```

---

## Validation Rules

### POST `/weather/check`

Request body:

```json
{
  "city": "Kyiv"
}
```

Validation:


| Field  | Rule             |
| ------ | ---------------- |
| `city` | Required         |
| `city` | Must be a string |
| `city` | Cannot be empty  |


---

### GET `/weather/history`

Supported query parameters:


| Field   | Rule              |
| ------- | ----------------- |
| `city`  | Optional string   |
| `limit` | Optional number   |
| `limit` | Minimum value: 1  |
| `limit` | Maximum value: 50 |


---

### GET `/weather/stats/:city`

Path parameter:


| Field  | Rule             |
| ------ | ---------------- |
| `city` | Required         |
| `city` | Must be a string |
| `city` | Cannot be empty  |


---

## Environment Variables


| Variable      | Required | Description                                     |
| ------------- | -------- | ----------------------------------------------- |
| `PORT`        | No       | Server port, defaults to `3000` if not provided |
| `MONGODB_URI` | Yes      | MongoDB connection string                       |


---

## Architecture Notes

The application keeps the feature scope intentionally focused inside `WeatherModule`.

The controller layer is responsible only for handling HTTP requests and delegating work to the service layer.

The service layer contains the core business logic:

- city geocoding;
- weather fetching;
- response normalization;
- persistence in MongoDB;
- aggregation-based analytics.

The schema layer defines the MongoDB document structure used to store weather check history.

---

## Error Handling

The API returns clear HTTP errors for common failure scenarios.


| Scenario                 | Expected Response           |
| ------------------------ | --------------------------- |
| Empty city name          | `400 Bad Request`           |
| City not found           | `404 Not Found`             |
| External API unavailable | `502 Bad Gateway`           |
| Invalid query parameters | `400 Bad Request`           |
| No statistics for city   | `404 Not Found`             |
| Unexpected server error  | `500 Internal Server Error` |


---

## Available Scripts

```bash
npm run start
```

Starts the application.

```bash
npm run start:dev
```

Starts the application in development mode with hot reload.

```bash
npm run build
```

Builds the project.

```bash
npm run lint
```

Runs ESLint checks.

```bash
npm run format
```

Formats the codebase with Prettier.

---

## Example Workflow

```text
1. Client sends city name to POST /weather/check
2. API resolves city coordinates through Open-Meteo Geocoding API
3. API fetches current weather from Open-Meteo Forecast API
4. Weather data is normalized into a clean response format
5. Weather check is saved to MongoDB
6. Client can retrieve history or request aggregated statistics
```

---

