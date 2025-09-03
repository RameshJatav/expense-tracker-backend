const { where } = require("sequelize");
const usersModel = require("./user_model");
const bcrypt = require("bcrypt");
const { cose } = require("@simplewebauthn/server/helpers");
const jwt = require("jsonwebtoken");
const JWT_SECRET = "AmT";

// exports.usercreate = async (req, res) => {
//   try {
//     const {
//       name_user,
//       mobile,
//       password,
//       balance,
//       today_cost,
//       last_monthCost,
//       role,
//     } = req.body;
//     if (!name_user || !mobile || !password || !role) {
//       return res.status(400).json({ Error: "Required are all field!." });
//     }
    
//     const existUser = await usersModel.findOne({ where: { mobile } });
//     if (existUser) {
//       return res.status(400).json({ message: "user Already exists." });
//     }
//     const haspasswoerd = await bcrypt.hash(password, 10);

//     const user_insert = await usersModel.create({
//       name_user,
//       mobile,
//       password: haspasswoerd,
//       balance,
//       today_cost,
//       last_monthCost,
//       role,
//     });
//     const { password: _, ...createdUser } = user_insert.dataValues;
//     return res
//       .status(200)
//       .json({ message: "user is create successfully..", createdUser });
//   } catch (error) {
//     console.log(error);
//     return res.status(500).json({ error: "internal server error.." });
//   }
// };

exports.usercreate = async (req, res) => {
  try {
    const {
      name_user,
      mobile,
      password,
      balance,
      today_cost,
      last_monthCost,
      role,
    } = req.body;

    // ✅ Basic field validation
    if (!name_user || !mobile || !password || !role) {
      return res.status(400).json({ Error: "All required fields must be filled." });
    }

    // ✅ Mobile number should be only digits
    if (!/^\d+$/.test(mobile)) {
      return res.status(400).json({ Error: "Mobile number must contain only digits." });
    }

    // ✅ Mobile number length and format check
    if (mobile.length === 10) {
      if (!/^[6-9]/.test(mobile)) {
        return res.status(400).json({ Error: "10-digit mobile must start with 6, 7, 8, or 9." });
      }
    } else if (mobile.length === 12) {
      if (!mobile.startsWith("91")) {
        return res.status(400).json({ Error: "12-digit mobile must start with '91'." });
      }
    } else {
      return res.status(400).json({ Error: "Mobile number must be 10 or 12 digits." });
    }

    // ✅ Check if user already exists
    const existUser = await usersModel.findOne({ where: { mobile } });
    if (existUser) {
      return res.status(400).json({ message: "User already exists." });
    }
      if(password.length < 6 ){
      return res.status(400).json({error: "Password must be at least 6 characters long."})
    }

    // ✅ Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // ✅ Create user
    const user_insert = await usersModel.create({
      name_user,
      mobile,
      password: hashedPassword,
      balance,
      today_cost,
      last_monthCost,
      role,
    });

    // ✅ Exclude password from response
    const { password: _, ...createdUser } = user_insert.dataValues;

    return res.status(200).json({ message: "User created successfully.", createdUser });

  } catch (error) {
    console.log(error);
    return res.status(500).json({ error: "Internal server error." });
  }
};

exports.userlogIn = async (req, res) => {
  try {
    const { mobile, password } = req.body;

    if (!mobile || !password) {
      return res
        .status(400)
        .json({ error: "mobile or password are required." });
    }
    if(password.length < 6 ){
      return res.status(400).json({error: "Password must be at least 6 characters long."})
    }
    const userfind = await usersModel.findOne({
      where: { mobile },
      attributes: ['id', 'mobile', 'password', 'role'], // ✅ password included
    });

    if (!userfind) {
      return res.status(404).json({ error: "user not found" });
    }

    const isCorrectpassword = await bcrypt.compare(password, userfind.password); // ✅ now it works

    if (!isCorrectpassword) {
      return res.status(400).json({ error: "incorrect password." });
    }

    const { password: _, ...userlogin } = userfind.dataValues;
    const token = jwt.sign(userlogin, JWT_SECRET, { expiresIn: "1h" });

    return res
      .status(200)
      .json({ message: "user SignIn successfully", userlogin, token });

  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "internal server error." });
  }
};


exports.userUpdate = async (req, res) => {
  const { id } = req.params;

  if (!id) {
    return res.status(400).json({ message: 'User ID is required.' });
  }

  const { mobile, password, name_user, balance, role } = req.body;

  try {
    const findUser = await usersModel.findOne({ where: { id } });

    if (!findUser) {
      return res.status(404).json({ error: 'User not found.' });
    }

    if(password.length < 6 ){
      return res.status(400).json({error: "Password must be at least 6 characters long."})
    }
    // Prepare the updated fields object
    const updates = {};

    if (mobile) updates.mobile = mobile;
    if (name_user) updates.name_user = name_user;
    if (balance !== undefined) updates.balance = balance; // Allow 0 as valid
    if (role) updates.role = role;

    // Only hash and update password if provided
    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      updates.password = hashedPassword;
    }

    // Update the user
    await usersModel.update(updates, { where: { id } });

    // Exclude password in response
    const { password: _, ...updatedFields } = updates;

    return res.status(200).json({ message: 'User updated successfully.', updatedFields });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Internal server error.' });
  }
};


exports.getUserbyId = async(req, res) =>{
    const { id } = req.params;
    if(!id){
        return res.status(400).json({message: 'Id is required.'});

    };
    try{
        const userdata = await usersModel.findOne({where: { id }});
        if(!userdata){
            return res.status(404).json({message: 'user is not found.'});
        };
        
        const { password:_, ...getuser} = userdata.dataValues;
        return res.status(200).json({ getuser: getuser});
    }
    catch(error){
        return res.status(500).json({error: 'Internal server error.'})
    }
    
};


 const resetCodes = new Map();

 function generateResetCode() {
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const digits = "0123456789";

  const randomLetter1 = letters[Math.floor(Math.random() * 26)];
  const randomLetter2 = letters[Math.floor(Math.random() * 26)];
  const randomDigits = Array.from({ length: 3 }, () => digits[Math.floor(Math.random() * 10)]).join('');

  return `R${randomLetter1}${randomLetter2}${randomDigits}`; // Example: RAB123
}

// ✅ 1. Generate Reset Code
exports.forgotPassword = async (req, res) => {
  try {
    const { mobile } = req.body;

    if (!mobile) {
      return res.status(400).json({ error: "Mobile number is required." });
    }

    const user = await usersModel.findOne({ where: { mobile } });

    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }

    const resetCode = generateResetCode();

    // 🔐 Store code temporarily (in production use DB or Redis)
    resetCodes.set(mobile, resetCode);

    return res.status(200).json({
      message: "Reset code generated successfully.",
      resetCode, // ⚠️ Don't return this in production, send via SMS/email instead
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Internal server error." });
  }
};

// ✅ 2. Reset Password using Code
exports.resetPassword = async (req, res) => {
  try {
    const { mobile, newPassword, resetCode } = req.body;

    if (!mobile || !newPassword || !resetCode) {
      return res.status(400).json({ error: "All fields are required." });
    }

    const storedCode = resetCodes.get(mobile);
    if (!storedCode || storedCode !== resetCode) {
      return res.status(400).json({ error: "Invalid or expired reset code." });
    }

    const user = await usersModel.findOne({ where: { mobile } });

    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await usersModel.update({ password: hashedPassword }, { where: { mobile } });

    // ✅ Remove code after use
    resetCodes.delete(mobile);

    return res.status(200).json({ message: "Password has been reset successfully." });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Internal server error." });
  }
};
