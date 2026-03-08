const mongoose = require('mongoose');

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/connectapp', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

module.exports = mongoose.connection;
// ```

// **What's happening here:**
// - `mongoose.connect()` → opens a connection to MongoDB
// - `process.env.MONGODB_URI` → when we deploy the app later, hosting platforms give you a real database URL stored as an environment variable. The `||` means "use this if that doesn't exist"
// - `'mongodb://localhost:27017/connectapp'` → this is your local MongoDB address. Port `27017` is MongoDB's default port. `connectapp` is the name of the database it will create automatically
// - We export `mongoose.connection` so other files can listen for when the connection is ready

// ---

// **Phase 3 — GraphQL Schema (typeDefs)**

// Remember from the breakdown — typeDefs are the **menu** of everything the frontend can ask for or do. We're defining:
// ```
// What our data looks like → types
// What you can fetch      → queries  
// What you can change     → mutations