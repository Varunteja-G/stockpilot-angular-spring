# StockPilot — Full-Stack Inventory Management

A portfolio-ready inventory and stock-control application built with **Java 21, Spring Boot, Angular, TypeScript, H2/PostgreSQL, Docker, and GitHub Actions**.

## Features

- Product CRUD with SKU, category, price, quantity, and reorder threshold
- Stock-in and stock-out transactions with validation
- Inventory dashboard showing total products, units, inventory value, and low-stock items
- Search and category filtering
- Low-stock and out-of-stock visual indicators
- REST API with transactional business logic and global error responses
- H2 for instant local startup and PostgreSQL for Docker deployment
- Responsive Angular standalone-component interface

## Run locally

### Prerequisites

- Java 21+
- Maven 3.9+
- Node.js 22.12+
- npm 10+

### Backend

```bash
cd backend
mvn spring-boot:run
```

### Frontend

```bash
cd frontend
npm install
npm start
```

Open `http://localhost:4200`.

## Run with Docker

```bash
docker compose up --build
```

Open `http://localhost:3001`.

## API endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/products` | List/search/filter products |
| GET | `/api/products/{id}` | Get a product |
| POST | `/api/products` | Create a product |
| PUT | `/api/products/{id}` | Update a product |
| DELETE | `/api/products/{id}` | Delete a product |
| POST | `/api/products/{id}/stock` | Increase or decrease stock |
| GET | `/api/inventory/stats` | Inventory dashboard metrics |

Stock adjustment example:

```json
{
  "type": "OUT",
  "quantity": 3,
  "note": "Customer order SO-1048"
}
```


## Publish to GitHub

Create an empty repository on GitHub, then run these commands from this project folder:

```bash
git init
git add .
git commit -m "Initial full-stack application"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
git push -u origin main
```

Before publishing, replace the author name or repository URL anywhere you want to personalize it.

## Suggested GitHub repository description

> Inventory management system built with Java, Spring Boot, Angular, TypeScript, REST APIs, PostgreSQL, Docker, and CI.

## Resume-ready bullets

- Built an inventory-management platform with Java, Spring Boot, Angular, and PostgreSQL to manage products, stock movements, reorder thresholds, and real-time inventory metrics.
- Implemented transactional stock validation, 7 REST endpoints, responsive product workflows, H2/PostgreSQL environments, Docker Compose, and automated CI builds.
