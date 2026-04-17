const sqlite3 = require('sqlite3');
const { open } = require('sqlite');
const path = require('path');

let dbInstance = null;

async function getDbConnection() {
  if (dbInstance) {
    return dbInstance;
  }

  // Open the database file (it creates it if it doesn't exist)
  dbInstance = await open({
    filename: path.join(__dirname, 'database.sqlite'),
    driver: sqlite3.Database
  });

  // Automatically initialize tables 
  await dbInstance.exec(`
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT,
        register_number TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT CHECK(role IN ('student', 'admin')) DEFAULT 'student',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS applications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        pass_type TEXT CHECK(pass_type IN ('Train Pass', 'Bus Pass')) NOT NULL,
        duration TEXT CHECK(duration IN ('Monthly', 'Semester')) NOT NULL,
        from_station TEXT NOT NULL,
        to_station TEXT NOT NULL,
        address TEXT NOT NULL,
        is_renewal BOOLEAN DEFAULT 0,
        documents TEXT,
        status TEXT CHECK(status IN ('Pending', 'Approved', 'Rejected')) DEFAULT 'Pending',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  // Insert default admin if not exists
  try {
     await dbInstance.run(`
        INSERT INTO users (name, email, register_number, password, role) 
        VALUES ('Admin', 'admin@licet.ac.in', 'admin123', '$2b$10$DSfNFJIZxEdjPNIGXpfeF.sMwdRqMemnHw1n1/UgjiCQenrwlcNDW', 'admin')
     `);
  } catch (error) {
     // Ignore constraint UNIQUE error if admin already exists
     if (!error.message.includes('UNIQUE constraint failed')) {
         console.error(error);
     }
  }

  console.log("SQLite Database completely initialized and connected!");
  return dbInstance;
}

module.exports = getDbConnection;
