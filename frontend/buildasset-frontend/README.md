# BuildAsset Hub – React frontend

A responsive frontend starter for the PS048 On-Demand Construction Equipment Rental & Asset Dispatch System.

## Requirements
- Node.js 18.18+ (Node.js 20 LTS recommended)
- npm

## Run on Windows
1. Extract `buildasset-frontend.zip`.
2. Open the extracted `buildasset-frontend` folder in VS Code.
3. Open Terminal → New Terminal.
4. Run:
   ```bash
   npm install
   ```
5. Copy `.env.example` to `.env` (Windows PowerShell: `Copy-Item .env.example .env`).
6. Run:
   ```bash
   npm run dev
   ```
7. Open the URL printed in the terminal, normally `http://localhost:5173`.

## Demo mode and backend mode
The project starts with `VITE_DEMO_MODE=true`, so the pages work with local demo data before the backend is ready.
To connect your Spring Boot services:
1. Start Eureka and all required microservices.
2. Start the API Gateway.
3. Edit `.env`:
   ```env
   VITE_API_BASE_URL=http://localhost:8080
   VITE_DEMO_MODE=false
   ```
   Replace port 8080 with your actual Gateway port.
4. Restart Vite after changing `.env` (`Ctrl+C`, then `npm run dev`).

## Backend routes
All backend requests use the API Gateway base URL from `VITE_API_BASE_URL` (default `http://localhost:8080`). The frontend uses these routes:

- `POST /api/auth/login` with `{ "username", "password" }`; the login response is a raw JWT string. User and admin sign-in use this same endpoint.
- `POST /api/auth/register` with `{ "username", "password" }`; the backend assigns the user role.
- `GET, POST /api/equipment`; `GET, PUT, DELETE /api/equipment/:id`
- `GET, POST /api/contractors`; `GET, PUT, DELETE /api/contractors/:id`
- `GET, POST /api/rentals`; `GET, PUT, DELETE /api/rentals/:id`
- `GET, POST /api/dispatches`; `GET, DELETE /api/dispatches/:id`; `PUT /api/dispatches/:id/start`, `/in-use`, and `/complete`
- `/api/payments` is listed in the gateway contract, but this frontend currently has no payment page or confirmed payment request/response model.

The backend source in this workspace does not include a maintenance service or controller. Maintenance remains available only in demo mode; its backend-mode controls are read-only. Google sign-in is also demo-only because no Google authentication endpoint is present in the backend source.

The API Gateway configuration is maintained outside this frontend. Confirm that its routes and authentication response match the contracts above. Server-side authorization must enforce user roles on protected endpoints.

## Included features
- Login and registration screens; JWT bearer token interceptor
- Protected dashboard routes and logout
- Dashboard summary and charts
- Equipment catalog CRUD
- Contractor directory CRUD
- Rental booking form with duration and estimated cost calculation
- Dispatch status workflow
- Maintenance records
- Search/filter, responsive sidebar, toast feedback
- Demo mode with localStorage-backed sample records

## Notes
- Demo mode is for frontend demonstration only; it is not a replacement for backend persistence or server-side security. In backend mode, operational records load from and save through the API Gateway; localStorage is used only for the signed-in session.
- For production, use HTTPS, validate authorization on the backend, and prefer secure HttpOnly cookies for tokens where your backend supports them.
- Do not expose secrets in Vite environment variables.
