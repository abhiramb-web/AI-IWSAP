# AI-IWSAP review notes

## Targeted changes made
- Updated `backend/app.py` CORS configuration to permit HTTP(S) origins on loopback hosts (`localhost` and `127.0.0.1`) on any local development port. This accommodates Vite choosing port 5174 or another port when 5173 is occupied. Credentials remain disabled.
- Cleaned the API client's error-handler indentation and corrected a stale comment referring to Flask; runtime behavior of the request path is unchanged.
- Normalized the frontend `.env` and `.env.example` text encoding while preserving the configured API base URL.

## Validation performed in the review environment
- Backend tests: `PYTHONPATH=. pytest -q` — 2 passed.
- TypeScript project check: `node node_modules/typescript/bin/tsc -b` completed successfully.
- Vite bundling could not be completed in this Linux review environment because the uploaded `node_modules` was installed for a different platform and lacks Rolldown's Linux native binding. This is an environment/dependency installation issue, not a reported source TypeScript error. Reinstall frontend dependencies on the target Windows machine with `npm ci`, then run `npm run build`.

## Important limitations
- This review does not prove that every possible feature is error-free. The current frontend keeps assessment results in React Router navigation state; refreshing the results page loses them because persistent scan storage/API endpoints are not implemented.
- AI diagnosis/Qwen integration and persistence were not added or simulated.
- Continue assessing only systems you own or have explicit permission to test.
