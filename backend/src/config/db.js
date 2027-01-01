const mongoose = require("mongoose");
const { env } = require("./env");

let cached = global.__saarthiMongoose;
if (!cached) {
  cached = global.__saarthiMongoose = { conn: null, promise: null };
}

async function connectDB() {
  if (!env.ATLASDB_URL) {
    const err = new Error(
      "Database is not configured. Please set ATLASDB_URL in your environment variables."
    );
    err.statusCode = 503;
    throw err;
  }

  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(env.ATLASDB_URL, {
        bufferCommands: false,
        serverSelectionTimeoutMS: 10000,
      })
      .then((m) => m)
      .catch((err) => {
        cached.promise = null;
        throw err;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}

module.exports = { connectDB };
