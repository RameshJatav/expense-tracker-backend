const { Sequelize } = require('sequelize');

const sequelize = new Sequelize('room_expensive', 'root', '', {
  host: 'localhost',
  dialect: 'mysql',
  logging: false,
  timezone: '+05:30'
   
});




module.exports = sequelize;