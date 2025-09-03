const express = require('express');
const router = express.Router();
const userTR = require('./tr_controller');


router.post('/', userTR.Make_transaction);
router.get('/user/:userId', userTR.userTransactions);
router.put('/uptate/:id', userTR.TRupdate )




module.exports = router;

