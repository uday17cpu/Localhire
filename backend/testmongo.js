const mongoose = require("mongoose");

const uri = "mongodb+srv://shray19:Shray123@cluster0.ldoavql.mongodb.net/?retryWrites=true&w=majority";

console.log("Connecting to MongoDB...");

async function connectDB() {
try {
await mongoose.connect(uri);
console.log("✅ MongoDB Connected Successfully");
} catch (error) {
console.log("❌ MongoDB Connection Failed");
console.error(error);
}
}

connectDB();
