const { Model, DataTypes } = require('sequelize');
const sequelize = require('../conn/mysql');

class usersModel extends Model {};

usersModel.init({
id: {
   type:DataTypes.INTEGER,
   primaryKey: true,
   autoIncrement: true,
 },
name_user:{
    type:DataTypes.STRING,
    allowNull:false,

},
mobile: {
  type: DataTypes.STRING(12),
  allowNull: false,
  unique: true,
  validate: {
    isNumeric: true, // sirf digits allowed
   }
},
password:{
    type:DataTypes.STRING,
    allowNull:false,
    
},
balance:{
    type:DataTypes.DECIMAL(9, 2),
    defaultValue: 0,
},
today_cost:{
    type:DataTypes.DECIMAL(9, 2),
    defaultValue: 0,
},
last_monthCost:{
    type:DataTypes.DECIMAL(9, 2),
    defaultValue: 0,
},
role:{
    type:DataTypes.ENUM('Stutants', 'Other_Work'),
    allowNull:false,

}


},
{
    sequelize,
    tableName: 'users',
    modelName: 'users'

});

module.exports = usersModel;


