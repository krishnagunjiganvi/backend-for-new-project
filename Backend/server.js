const express=require("express");
const app=express();
const mongoose=require("mongoose");
const Notebook = require("./model/notes");

const {createAccount,login}=require("./controller/user")
const {createNotebook,getNotes,updateNotebook,deleteNotebook}=require("./controller/notes")

require("dotenv").config();
const port = process.env.port || 5000;
app.use(express.json());
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  next();
});

app.post("/signin",createAccount);
app.post("/CreateNotebook",createNotebook);
app.get("/allnotebooks",getNotes)
app.post("/login",login);
app.put("/update/:id",updateNotebook)
app.delete("/api/delete-note/:id", deleteNotebook);


mongoose.connect(process.env.mongo_url)
.then(()=>{
    app.listen(port,()=>{
    console.log(`server is running on port ${port}`);
})    
    console.log("database is connected")})
.catch((e)=>{
    console.log("something went wrong",e)});