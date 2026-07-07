import { connectDB } from "./mongodb";

export default async function handler(req,res){

    if(req.method!=="POST")
        return res.status(405).json({message:"Method not allowed"});

    const {type,record}=req.body;

    const db=await connectDB();

    await db.collection(type).insertOne(record);

    res.status(200).json({
        success:true
    });

}