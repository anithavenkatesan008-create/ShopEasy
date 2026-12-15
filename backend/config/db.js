
const mysql = require("mysql2");
require("dotenv").config();

const isLocal =
    !process.env.DB_HOST ||
    process.env.DB_HOST === "localhost" ||
    process.env.DB_HOST === "127.0.0.1";

const db = mysql.createPool({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || "ecommerce_db",
    port: Number(process.env.DB_PORT || 3306),

    // TiDB Cloud requires a secure TLS connection
    ssl: isLocal
        ? undefined
        : {
              minVersion: "TLSv1.2"
          },

    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0
});

// Test database connection
db.getConnection((err, connection) => {
    if (err) {
        console.error("MySQL Connection Failed:", err.message);
        return;
    }

    console.log("MySQL Database Connected Successfully!");

    connection.query(
        `SELECT
            DATABASE() AS database_name,
            @@port AS mysql_port,
            COUNT(*) AS total_users
         FROM users`,
        (err, results) => {
            if (err) {
                console.error("Database Check Failed:", err.message);
            } else {
                console.log("BACKEND DATABASE DETAILS:", results);
            }

            // Return connection to pool
            connection.release();
        }
    );
});

module.exports = db;
