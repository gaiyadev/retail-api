require('dotenv').config();
const app = require('./src/app');
const { sequelize } = require('./src/models');

const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established.');

    // Sync all models — use alter only when DB_ALTER=true is explicitly set
    const shouldAlter = process.env.DB_ALTER === 'true';
    await sequelize.sync({ alter: shouldAlter });
    console.log('✅ Database synced.');

    app.listen(PORT, () => {
      console.log(`🚀 Retail API running on http://localhost:${PORT}`);
      console.log(`   Environment: ${process.env.NODE_ENV}`);
    });
  } catch (error) {
    console.error('❌ Unable to start server:', error);
    process.exit(1);
  }
}

startServer();
