const Notebook =require("../model/notes");

const createNotebook = async (req, res) => {
    try{
        const{heading,content,imageUrl} = req.body;
        const data = await Notebook.create({heading,content,imageUrl})

        res.json({
            message:"Notebook created successfully",
            data
        })

    } catch(error){
        res.send(error.message);
    }
}

const getNotes = async (req,res) => {
   try{
     const allnotebooks =await Notebook.find();
    res.json({
        allnotebooks
    })
   } catch(error){
        res.send(error.message);
    }
}

const updateNotebook = async (req,res) => {
  try {
    const id = req.params.id;
    const {heading, content, imageUrl} = req.body;
    const updateNotes = await Notebook.findByIdAndUpdate(
      id,
      { heading, content, imageUrl },
      { new: true }
    );
    if (!updateNotes) {
      return res.status(404).send("Note not found");
    }

    res.json({
      message: "Note updated successfully",
      updateNotes
    });
  } catch (error) {
    res.send(error.message);
  }
};

const deleteNotebook=async (req,res) => {
  try{
    const id=req.params.id;
  const notebook=await Notebook.findByIdAndDelete(id);
  if(!notebook){
    return res.send("Notebook not found");
  }
  res.send("Notes is deleted");
  } catch(error){
    res.send(error.message);
  }
}
module.exports={createNotebook,getNotes,updateNotebook,deleteNotebook}; 