
const mysql = require("mysql2");
require("dotenv").config();

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: process.env.DB_PASSWORD,
    database: "ecommerce_db",
    port: 3306,
    allowPublicKeyRetrieval: true
});

// Connect to MySQL
db.connect((err) => {
    if (err) {
        console.error("MySQL Connection Failed:", err.message);
    } else {
        console.log("MySQL Database Connected Successfully!");

        // Check database name, port and user count
        db.query(
            `SELECT
                DATABASE() AS database_name,
                @@port AS mysql_port,
                COUNT(*) AS total_users
             FROM users`,
            (err, results) => {
                if (err) {
                    console.log("Database Check Failed:", err.message);
                } else {
                    console.log("BACKEND DATABASE DETAILS:", results);
                }
            }
        );
    }
});

module.exports = db;
