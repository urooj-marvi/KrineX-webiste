const { initDB, sequelize, InstallerDevice } = require('./db');
initDB().then(() => {
  return sequelize.query('SHOW TABLES');
}).then(([res]) => {
  console.log('Tables:', res.map(r => Object.values(r)[0]));
  process.exit(0);
}).catch(e => {
  console.error(e);
  process.exit(1);
});
