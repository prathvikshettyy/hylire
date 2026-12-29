const { PORT } = require('./config/environment');
const app = require('./app');

const server = app.listen(PORT, () => {
  console.log(`Hylire Backend Server is running on port ${PORT}`);
});

module.exports = server;
