# AI-IWSAP Frontend

Frontend for the AI Intelligent Web Security Assessment Platform.
React + TypeScript + Vite + Tailwind CSS + React Router.

This is the **frontend only**. The security engine, risk engine, database,
and AI engine (Ollama + Qwen 3) are implemented separately in Python/Flask
and are consumed exclusively through the REST API defined by
`VITE_API_BASE_URL`.

## Getting started

```bash
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:5173

## Build

```bash
npm run build
```

## Status

Phase 1 of 14 complete: project setup only. See project instructions for
the full phased build plan.
