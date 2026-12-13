# ShopEZ Frontend

React storefront and admin console for the ShopEZ MERN application.

## Setup

```powershell
npm install
Copy-Item .env.example .env
npm start
```

The frontend runs on `http://localhost:3000`. Set `REACT_APP_API_URL` in `.env` when the backend is not running at `http://localhost:6001`.

## Scripts

- `npm start` - run the development server
- `npm run build` - create a production build
- `npm test -- --watchAll=false` - run the frontend test suite

## Demo Accounts

The backend seeds these accounts when the database is empty:

- Customer: `customer@shopez.com` / `customer123`
- Admin: `admin@shopez.com` / `admin123`
