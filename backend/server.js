require('dotenv').config();
const app = require('./app');

const PORT = Number(process.env.PORT) || 3000;

const server = app.listen(PORT, () => {
  console.log(`CI/CD Pipeline Monitor server listening on port ${PORT}`);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(
      `Port ${PORT} is already in use. Stop the existing process or start on another port (e.g. PORT=4000 npm start).`
    );
    process.exit(1);
  }
  throw err;
});
