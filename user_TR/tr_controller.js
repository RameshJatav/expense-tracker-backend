const userTrModel = require('./tr_model');
const userModel = require('../users/user_model');
const { Transaction, where } = require('sequelize');
const { Op } = require("sequelize"); // Import Sequelize Op


function toFixed2WithRounding(num) {
  return Number(Math.round(num * 100) / 100);
}


// exports.Make_transaction = async(req, res)=>{
//     const { userId, mobile, amount, shop_name, expensive, remark, type } = req.body;

//     if( !userId || !mobile || !amount || !shop_name || !expensive || !remark || !type ){
//         return res.status(400).json({error: 'All required fields must be provided.'});
//     }
//     try{
//         const user = await userModel.findOne({ where: { id: userId }});
//         if(!user){
//             return res.status(404).json({ error: "User not found."});
//         }

//         const before_balance = toFixed2WithRounding( Number(user.balance));
//         const txn_amount = toFixed2WithRounding( Number(amount));
//         let after_balance = before_balance;

//         let status = "Success";

//         if(type === 'Debit'){
//             if(before_balance < txn_amount){
//                 status = 'faild';
//             }else{
//                 after_balance = toFixed2WithRounding(before_balance - txn_amount);
//             }
//         }else if(type === 'Credit'){
//             after_balance = toFixed2WithRounding(before_balance + txn_amount);
//         }else{
//             return res.status(400).json({error: 'Transaction type must be Debit or Credit'})
//         }
//         if(status === 'Success'){
//             await userModel.update(
//                 {balance: after_balance},
//                 {where: { id:userId }}
//             );
//         }
//         const createdTxn = await userTrModel.create({
//             userId: user.id,
//             mobile: user.mobile,
//             amount: txn_amount,
//             balance: before_balance,
//             before_balance: before_balance,
//             after_balance: after_balance,
//             shop_name,
//             expensive,
//             remark,
//             type,
//             status
//         });
//         return res.status(200).json({
//             message: `Transaction ${status === 'Success'? 'completed': 'failed due to Insufficient banace'}`,
//             transaction: createdTxn
//         });
//     }catch(error){
//         console.log(error)
//         return res.status(500).json({message: 'internal server error.'});

//     };

// };

exports.Make_transaction = async (req, res) => {
  const { userId, mobile, amount, shop_name, expensive, remark, type } = req.body;

  if (!userId || !mobile || !amount || !shop_name || !expensive || !remark || !type) {
    return res.status(400).json({ error: 'All required fields must be provided.' });
  }

  try {
    const user = await userModel.findOne({ where: { id: userId } });

    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }

    const before_balance = toFixed2WithRounding(Number(user.balance));
    const txn_amount = toFixed2WithRounding(Number(amount));
    let after_balance = before_balance;
    let status = "Success";

    if (type === 'Debit') {
      // Allow negative balances
      after_balance = toFixed2WithRounding(before_balance - txn_amount);
    } else if (type === 'Credit') {
      after_balance = toFixed2WithRounding(before_balance + txn_amount);
    } else {
      return res.status(400).json({ error: 'Transaction type must be Debit or Credit' });
    }

    // Update user balance
    await userModel.update(
      { balance: after_balance },
      { where: { id: userId } }
    );

    // Create transaction
    const createdTxn = await userTrModel.create({
      userId: user.id,
      mobile: user.mobile,
      amount: txn_amount,
      balance: before_balance,
      before_balance: before_balance,
      after_balance: after_balance,
      shop_name,
      expensive,
      remark,
      type,
      status
    });

    return res.status(200).json({
      message: `Transaction completed.`,
      transaction: createdTxn
    });

  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

exports.userTransactions = async (req, res) => {
  const { userId } = req.params;

  if (!userId) {
    return res.status(400).json({ error: 'UserID is required.' });
  }

  try {
    const user = await userModel.findByPk(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    const allTransactions = await userTrModel.findAll({
      where: { userId },
      order: [['createdAt', 'DESC']]
    });

    const totalAllTimeTransactions = allTransactions.length;

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const last30DaysTransactions = allTransactions.filter(txn =>
      new Date(txn.createdAt) >= thirtyDaysAgo
    );

    const totalAmountLast30Days = last30DaysTransactions.reduce(
      (sum, txn) => sum + Number(txn.amount), 0
    );

    return res.status(200).json({
      totalAllTimeTransactions,
      totalLast30Days: last30DaysTransactions.length,
      totalAmountLast30Days,
      transactions: allTransactions
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal server error.' });
  }
};

exports.getUserTransactionsByMonth = async (req, res) => {
  const { userId } = req.params;
  const { month } = req.query; // e.g., ?month=8 for August

  // Validate inputs
  if (!userId || !month) {
    return res.status(400).json({ error: 'UserID and month are required.' });
  }

  const monthInt = parseInt(month);
  if (isNaN(monthInt) || monthInt < 1 || monthInt > 12) {
    return res.status(400).json({ error: 'Month must be a number between 1 and 12.' });
  }

  try {
    // Check if user exists
    const user = await userModel.findByPk(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    // Get all transactions for the user
    const allTransactions = await userTrModel.findAll({
      where: { userId },
      order: [['createdAt', 'DESC']]
    });

    // Filter transactions by the specified month (from createdAt)
    const monthTransactions = allTransactions.filter(txn => {
      const txnMonth = new Date(txn.createdAt).getMonth() + 1; // JS months are 0-based
      return txnMonth === monthInt;
    });

    // Calculate total amount of filtered transactions
    const totalAmount = monthTransactions.reduce((sum, txn) => {
      return sum + Number(txn.amount);
    }, 0);

    // Send response
    return res.status(200).json({
      userId,
      filteredMonth: monthInt,
      filteredTransactionCount: monthTransactions.length,
      filteredTotalAmount: totalAmount,
      transactions: monthTransactions
    });

  } catch (err) {
    console.error('Error in getUserTransactionsByMonth:', err);
    return res.status(500).json({ error: 'Internal server error.' });
  }
};


exports.TRupdate = async(req, res)=>{
    const { id } = req.params;
    if(!id){
        return res.status(400).json({error: 'Transaction Id is required.'});
    }
    const {        
        userId,
        mobile,
        amount,
        balance,
        after_balance,
        before_balance,
        shop_name,
        expensive,
        remark,
        type,
        status
        } = req.body;

        try{

        const transaction = await userTrModel.findOne({ where: {id} });
        if(!transaction){
            return res.status(404).json({error: 'Transaction is not found.'});
        }
        const TRupdate = ({
            userId,
            mobile,
            amount,
            balance,
            after_balance,
            before_balance,
            shop_name,
            expensive,
            remark,
            type,
            status
            
        });
       await userTrModel.update(TRupdate,{where:{id}});
        return res.status(200).json({message: 'Transaction updated successfully'});
    }
    catch(error){
        return res.status(500).json({error:'Internal server error'});
    }
};