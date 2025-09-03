const {Model, DataTypes}= require('sequelize');
const sequelize = require('../conn/mysql');
const userModel = require('../users/user_model')

class userTrModel extends Model{};
 
userTrModel.init({
    id:{
        type:DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey:true,
        allowNull: false
    },
    userId:{
        
        type: DataTypes.INTEGER,
        allowNull:false
    },
    mobile:{
        type:DataTypes.STRING(12),
        allowNull:false
    },
    amount:{
        type:DataTypes.DECIMAL(9, 2),
        allowNull:false
    },
    balance:{
        type: DataTypes.DECIMAL(9, 2),
        allowNull: false,
    },
    after_balance:{
        type: DataTypes.DECIMAL(9, 2),
        allowNull:false,
    },
    before_balance:{
        type:DataTypes.DECIMAL(9, 2),
        allowNull:false
    },
    shop_name:{
        type:DataTypes.STRING,
        allowNull:true
    },
    
    expensive:{
        type:DataTypes.STRING,
        allowNull:true
    },
    remark:{
        type:DataTypes.STRING,
        allowNull:true
    },
    type:{
        type:DataTypes.ENUM('Debit', 'Credit'),
        allowNull:false
    },
    status:{
        type:DataTypes.ENUM('Success', 'faild'),
        allowNull:false
    },
   
},
{
    sequelize,
    tableName: 'userTransactions',
    modelName: 'userTrModel',

});

userTrModel.belongsTo(userModel,{ foreignKey: 'userId'});
userModel.hasMany(userTrModel, { foreignKey: 'userId' });

module.exports = userTrModel;
