# Vaishnavi Travels — split frontend/backend project

## Folder layout
- `frontend/` — your supplied React + TanStack Start frontend, preserved as received.
- `backend/` — Express + MongoDB API, JWT authentication, admin-only driver account creation, driver/vehicle/customer/duty APIs and GPS location endpoints with Socket.IO event publishing.

## Important current status
The supplied frontend is a frontend-only demo. Its `src/features/travels/store.tsx` stores records in React memory, and its driver page includes a demo driver selector. It does not call an API or include a login route. This package adds the backend API, but the existing screens are **not yet wired to it**. Do not deploy this as a finished connected production app until frontend authentication and API integration are completed and tested.

The backend protects routes by JWT role. Drivers can read only their assigned duties and update their permitted duty fields. Only admins can create driver logins through `POST /api/auth/drivers`. There is no public registration route. The GPS API accepts coordinates only for a driver's active assigned duty; browser geolocation permission and frontend location-watch code still need to be connected.

## 1. Configure MongoDB
1. Create a MongoDB Atlas cluster.
2. In Atlas, create a database user and password.
3. Add your current IP address under Network Access (for local testing).
4. Select Connect → Drivers and copy the connection string.
5. In `backend/`, copy `.env.example` to `.env`.
6. Replace `YOUR_DB_USERNAME`, `YOUR_DB_PASSWORD`, and `YOUR_CLUSTER` in `MONGODB_URI`. URL-encode special characters in the database password (for example `@` becomes `%40`).
7. Replace `JWT_SECRET` with a long random secret. Never commit `.env` to GitHub.

Example:
`MONGODB_URI=mongodb+srv://mohini:MyPassword%40123@cluster0.abcde.mongodb.net/vaishnavi_travels?retryWrites=true&w=majority`

## 2. Run backend
Open terminal:
```powershell
cd backend
npm install
Copy-Item .env.example .env
# Edit .env and save your real Atlas connection string
npm run dev
```
Health check: `http://localhost:5000/api/health`

Create first admin (run in a second terminal after backend `.env` is configured):
```powershell
cd backend
npm run seed:admin -- "Vaishnavi Admin" admin "ChooseA_Strong_Password"
```
Use the username/password you supplied in that command. Do not share the password in chat or commit it.

## 3. API endpoints
- `POST /api/auth/login` — login; returns JWT and role.
- `GET /api/auth/me` — current authenticated account.
- `POST /api/auth/drivers` — admin only; creates driver profile + login in one operation.
- `PATCH /api/auth/drivers/:id/credentials` — admin only; reset username/password.
- `GET /api/drivers`, `PATCH /api/drivers/:id`, `DELETE /api/drivers/:id` — admin management.
- `GET/POST/PATCH/DELETE /api/vehicles` — admin creates/updates/deletes; authenticated reads.
- `GET/POST/PATCH/DELETE /api/customers` — admin creates/updates/deletes; authenticated reads.
- `GET/POST /api/duties`, `GET/PATCH/DELETE /api/duties/:id` — role-scoped duty management.
- `POST /api/gps/location` — driver sends GPS during own ongoing duty.
- `GET /api/gps/live` — admin gets latest location per driver.
- Socket.IO event `driver:location` is broadcast to authenticated admin sockets.

All protected endpoints need header:
`Authorization: Bearer YOUR_JWT_TOKEN`

## 4. Frontend
Frontend install/run (in another terminal):
```powershell
cd frontend
npm install
npm run dev
```
Your frontend is TanStack Start + React (not plain Vite React). It currently uses demo state. The next integration task is to add a login route, auth context/token handling, replace the demo repository with API-backed queries/mutations, remove the demo driver selector, and add a geolocation watch on duty start/stop. Keep API base URL in frontend environment configuration, not in backend secrets.

## 5. Deployment notes
Deploy the Express backend to a Node-capable host (Render/Railway/etc.) and use MongoDB Atlas. Set the same environment variables in the hosting dashboard. Set `CLIENT_ORIGIN` to your deployed frontend URL. The frontend host must be configured to use the deployed API URL after integration. Browser GPS requires HTTPS and the driver's explicit location permission.
