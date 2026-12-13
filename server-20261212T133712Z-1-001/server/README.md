# ShopEZ Backend

Express/Mongoose API for ShopEZ.

## Setup

```powershell
npm install
Copy-Item .env.example .env
npm start
```

The API runs at `http://localhost:6001` by default.

## Environment

- `MONGO_URI` - MongoDB connection string. The default is `mongodb://127.0.0.1:27017/shop`.
- `JWT_SECRET` - required secret used to sign and verify authentication tokens.
- `ADMIN_REGISTRATION_SECRET` - required private secret for creating an admin account through the registration form.
- `PORT` - optional API port; defaults to `6001`.

When MongoDB is empty, the server seeds demo products, categories, a customer account, and an admin account.

## Scripts

- `npm start` - start the API
- `npm run dev` - start with Node watch mode
- `npm run check` - syntax-check the entry point
- `npm test` - run the available syntax check
