const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

/* MongoDB Connection */

mongoose.connect("mongodb://127.0.0.1:27017/voting_system")
.then(() => {
    console.log("MongoDB connected");
})
.catch(err => console.log(err));


/* User Schema */

const UserSchema = new mongoose.Schema({
    name: String,
    email: String,
    password: String,
    ward: String,
    age: Number,
    imagePath: String
});

const User = mongoose.model("users", UserSchema);


/* Signup API */

app.post("/signup", async (req,res) => {

    try {

        const user = new User(req.body);

        await user.save();

        res.json({
            message:"User registered successfully"
        });

    } catch(error){

        res.status(500).json(error);

    }

});


/* Login API */

app.post("/login", async (req,res) => {

    const {email,password} = req.body;

    const user = await User.findOne({email,password});

    if(user){
        res.json(user);
    }
    else{
        res.status(401).json({
            message:"Invalid credentials"
        });
    }

});


app.listen(5000, ()=>{
    console.log("Server running on port 5000");
});