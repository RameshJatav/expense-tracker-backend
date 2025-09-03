const express = require("express");
const app = express();
const bodyParser = require("body-parser");
const cors = require("cors");
const sequelize = require("./conn/mysql");
 
app.use(cors());
app.use(express.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

app.get("/", (req, res) => {
  try {
    return res.status(200).json({ message: "Hello RestFull Apis." });
  } catch (error) {
    return res.status(500).json({ error: "Internal server error" });
  }
});

const users = require("./users/user_routes");
const userTR = require("./user_TR/tr_router");

//use routers
app.use("/user/api", users);
app.use('/transaction/api', userTR);

const port = 4020;

sequelize.sync()
  .then(() => {
    console.log("Database synced successfully");
  })
  .catch((error) => {
    console.log("failed to sync database:", error);
  });

app.listen(port, () => {
  console.log(`server is runn.. http://localhost:${port}/`);
});
