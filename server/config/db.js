const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // Disable buffering globally so queries fail fast if connection is offline
    mongoose.set('bufferCommands', false);

    const conn = await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 3000, // Timeout after 3 seconds
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    // Do not exit process, allow server to run and handle requests gracefully
  }
};

module.exports = connectDB;
