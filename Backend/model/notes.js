const mongoose=require("mongoose");
const notescheme = new mongoose.Schema({
    heading:{
        type:String,
        required:true,
        uppercase:true
    },
    content:{
        type:String,
        required:true
    },
    imageUrl:{
        type:String,
        default:''
    }
    })
    module.exports = mongoose.model("notes",notescheme);

