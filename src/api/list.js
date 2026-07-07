import { connectDB } from "./mongodb";

export default async function handler(req,res){

    const password=req.headers["x-admin-password"];

    if(password!==process.env.ADMIN_PASSWORD){

        return res.status(401).json({
            message:"Unauthorized"
        });

    }

    const type=req.query.type;

    const db=await connectDB();

    const records=await db.collection(type)
        .find({})
        .sort({submittedAt:1})
        .toArray();

    res.status(200).json(records);

}