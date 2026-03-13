# Distributed Task Scheduler

A robust, high-performance distributed task scheduler built with **Node.js**, **TypeScript**, and **BullMQ**. This system is designed to handle millions of tasks with high reliability, ensuring exactly-once execution and horizontal scalability.

## 🚀 Overview

The Distributed Task Scheduler allows you to offload time-consuming tasks or schedule delayed jobs across a cluster of workers. It uses **Redis** as a backing store and **BullMQ** for robust queue management, supporting features like job prioritization, delayed execution, and automatic retries.

### Key Features
- **Clean Architecture:** Strictly decoupled layers (Domain, Application, Infrastructure, Interfaces).
- **Horizontal Scaling:** Easily scale workers to handle increased load.
- **Reliable Processing:** Built-in support for retries, idempotency, and graceful shutdowns.
- **Monitoring Dashboard:** Real-time visibility into queue health via BullBoard.
- **Dockerized Environment:** Instant setup with Docker Compose.

---

## 🏗️ Architecture

The project follows the principles of **Clean Architecture**, ensuring that the business logic is independent of the underlying infrastructure and external frameworks.

```mermaid
graph TD
    subgraph Interfaces
        API[API Producer]
        Worker[Task Worker]
    end

    subgraph "Application Logic"
        UseCase[ProcessTaskUseCase]
    end

    subgraph Infrastructure
        Adapter[BullMQ Adapter]
        Config[Redis/BullMQ Config]
    end

    subgraph Data
        Redis[(Redis)]
    end

    API --> UseCase
    UseCase --> Adapter
    Adapter --> Config
    Config --> Redis
    Worker --> Adapter
```

---

## 🛠️ Tech Stack

- **Backend:** Node.js, TypeScript, Express
- **Queue Engine:** BullMQ
- **Data Store:** Redis
- **Containerization:** Docker, Docker Compose
- **Monitoring:** BullBoard

---

## 🚦 Getting Started

### Prerequisites
- [Docker](https://www.docker.com/) & [Docker Compose](https://docs.docker.com/compose/)
- [Node.js](https://nodejs.org/) (v18+ recommended)

### Quick Start with Docker
The easiest way to get the scheduler running is using Docker Compose, which spins up the API, three worker replicas, and a Redis instance.

```bash
# Clone the repository
git clone <your-repo-url>
cd Distributed_Task_Scheduler

# Start the cluster
docker-compose up -d --build
```

The API will be available at `http://localhost:3000`.

### Local Development Setup
If you want to run the components individually:

1.  **Install dependencies:**
    ```bash
    npm install
    ```
2.  **Ensure Redis is running** (default: `localhost:6379`).
3.  **Start the API:**
    ```bash
    npm run start:api
    ```
4.  **Start a Worker:**
    ```bash
    npm run start:worker
    ```

---

## 📖 API Reference

### Schedule a Task
Adds a new task to the distributed queue.

- **URL:** `/api/tasks`
- **Method:** `POST`
- **Body:**
  ```json
  {
    "taskName": "sendEmail",
    "payload": { "userId": 123, "template": "welcome" },
    "delayMs": 5000,
    "priority": 1,
    "customJobId": "unique-id-123"
  }
  ```
- **Success Response:** `202 Accepted`

---

## 📊 Monitoring

The project includes **BullBoard**, a visual dashboard for managing and monitoring your queues.

- **Access URL:** `http://localhost:3000/admin/queues`
- **Features:** View active/completed/failed jobs, retry failed jobs, and monitor throughput.

---

## 📂 Project Structure

```text
src/
├── domain/             # Enterprise logic (Interfaces, Entities)
├── application/        # Business logic (Use Cases)
├── infrastructure/     # External tools (Redis, BullMQ, Adapters)
└── interfaces/         # Entry points (HTTP API, Workers)
```

---

## 📄 License
This project is licensed under the ISC License.
