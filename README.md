# CashSync

CashSync is my final year project. It is a web app for small online clothing shops in Nepal that sell through Facebook Messenger.

A lot of these shops take orders in chat, usually in Romanised Nepali, and then copy them into a notebook or spreadsheet by hand. Orders get missed, stock goes wrong, and it is hard to keep track of cash on delivery payments.

CashSync is meant to help with that. It will:

- turn order messages into orders and ask about anything that is missing
- update stock when the owner approves an order
- show how much money came in and went out
- help shops plan stock for busy seasons like Dashain and Tihar

## Folders

The project follows MVC (Model, View, Controller):

```
CashSync-repo/
├── package.json          runs the client and server together
├── client/               VIEW: React app (Vite)
│   ├── public/landing/   landing page
│   └── src/
│       ├── pages/        one file per screen
│       ├── components/   app layout and shared pieces
│       ├── data/         sample data until the API is ready
│       ├── api.js        calls the server
│       └── styles/
└── server/               Node.js + Express API
    ├── openapi.json      Swagger API document
    └── src/
        ├── models/       MODEL: MongoDB schemas
        ├── controllers/  CONTROLLER: what each URL does
        ├── routes/       which URL goes to which controller
        ├── middleware/   checks that the user is signed in
        ├── services/     order reading, order approval, passwords and sessions
        ├── app.js        puts the routes together
        └── server.js     starts the server
```

Shops can register, sign in and see their own Today screen. Owners can approve orders on the Today screen, which updates the stock. The other screens still use sample data, and the Python analytics part comes later.

## Run it

1. Copy `server/.env.example` to `server/.env`.
2. Run `npm install`, then `docker compose up -d` to start MongoDB.
3. Run `npm run dev`.

- App: http://localhost:5173
- API document (Swagger): http://localhost:3000/api-docs

Run the tests with `npm test -w server`.
