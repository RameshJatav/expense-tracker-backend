const express = require('express');
const router = express();
const userController = require('./user_controller');

router.post('/', userController.usercreate);
router.post('/signIn', userController.userlogIn);
router.put('/update/:id', userController.userUpdate)
router.get('/get/:id', userController.getUserbyId)
router.post('/forgot-password', userController.forgotPassword);
router.put('/reset-password', userController.resetPassword);

module.exports = router;


// "name_user": "testing1",
// "balance": 1000,
// "today_cost": 200,
// "last_monthCost": 3000, 
// "role": "Stutants",
// "mobile": "7894561214",
// "password": "aaa777",