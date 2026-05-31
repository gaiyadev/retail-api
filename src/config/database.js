const { Sequelize } = require('sequelize');
const path = require('path');

const dbPath = path.resolve(process.env.DB_STORAGE || './database.sqlite');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: dbPath,
  logging: process.env.NODE_ENV === 'development' ? console.log : false,
  define: {
    timestamps: true,
    underscored: false,
  },
});

module.exports = sequelize;
