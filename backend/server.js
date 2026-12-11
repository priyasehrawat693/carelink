require("dotenv").config()
const app = require("./src/app");
const dbconnect = require("./src/db/db");

 dbconnect();

app.listen(8000,()=>{
    console.log("Server Started");
})