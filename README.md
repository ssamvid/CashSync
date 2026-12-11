# CashSync

CashSync is my final year project. It is a web app for small online clothing shops in Nepal that sell through Telegram, WhatsApp and Facebook.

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
│       └── styles/
└── server/               Node.js + Express API
    └── src/
        ├── models/       MODEL: MongoDB schemas (next step)
        ├── controllers/  CONTROLLER: what each URL does
        ├── routes/       which URL goes to which controller
        └── server.js     starts the server
```

The screens use sample data for now. MongoDB models and the Python analytics part come next.

## Run it

```
npm install
npm run dev
```

The app opens on http://localhost:5173 and the server runs on http://localhost:3000.
Copy `server/.env.example` to `server/.env` first.
