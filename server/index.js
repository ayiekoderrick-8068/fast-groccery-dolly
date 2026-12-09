const { createApp } = require("./app");

const PORT = process.env.PORT || 4000;
const app = createApp();

// Listens on import as before (Vercel and `node index.js` both rely on it).
// The app itself lives in app.js so tests can import it without a socket.
app.listen(PORT, () => console.log(`Fast Frosty API listening on http://localhost:${PORT}`));

module.exports = app;
