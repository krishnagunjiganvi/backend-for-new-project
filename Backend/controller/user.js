const User=require("../model/user");
const createAccount=async(req,res)=>{

  try{
    const {name,email,password}=req.body
  const userdata=await User.create({
    name,email,password

})
 res.json({
    message:"Account created successfully",
    userdata
 })
  }
  catch(e){
    res.status(400).json({ error: e.message || 'Account creation failed' });
  }
}

const login=async(req,res)=>{
  try{
    const {email,password}=req.body;
    const userdata = await User.findOne({email});
    if(!userdata){
      return res.status(404).json({ error: 'User not found' });
    }
    if(userdata.password !== password){
      return res.status(401).json({ error: 'Password is invalid' });
    }

    res.json({
      message: 'welcome to kle college',
      userdata
    });
  } catch(error){
    res.status(500).json({ error: error.message || 'Login failed' });
  }
}
module.exports={createAccount,login}