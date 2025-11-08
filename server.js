// Import mysql package (better and more stable than mysql)
const mysql = require("mysql");

// 1️⃣ Create connection (without selecting DB yet)
const db = mysql.createConnection({
    host: "localhost",
    user: "example_user", // Change as needed
    password: "password", // Change as needed
});

// Connect to MySQL
db.connect((err) => {
    if (err) throw err;
    console.log("✅ Connected to MySQL Server!");

    // 2️⃣ Create database if it doesn't exist
    db.query("CREATE DATABASE IF NOT EXISTS test_db", (err) => {
        if (err) throw err;
        console.log("🛠️ Database 'test_db' ready.");

        // 3️⃣ Switch to test_db
        db.changeUser({ database: "test_db" }, (err) => {
            if (err) throw err;

            // 4️⃣ Create both tables
            const createCustomers = `
        CREATE TABLE IF NOT EXISTS customers (
          customer_id INT AUTO_INCREMENT PRIMARY KEY,
          name VARCHAR(50),
          city VARCHAR(50)
        );
      `;
            const createOrders = `
        CREATE TABLE IF NOT EXISTS orders (
          order_id INT AUTO_INCREMENT PRIMARY KEY,
          product_name VARCHAR(50),
          amount DECIMAL(10,2),
          customer_id INT,
          FOREIGN KEY (customer_id) REFERENCES customers(customer_id)
        );
      `;

            // Run both table creation queries in order
            db.query(createCustomers, (err) => {
                if (err) throw err;
                db.query(createOrders, (err) => {
                    if (err) throw err;
                    console.log("📦 Tables 'customers' and 'orders' are ready.");

                    // 5️⃣ Insert sample data (only if tables are empty)
                    insertSampleData();
                });
            });
        });
    });
});

// -----------------------------
// Function to insert data if empty
// -----------------------------
function insertSampleData() {
    const checkSql = "SELECT COUNT(*) AS count FROM customers";
    db.query(checkSql, (err, result) => {
        if (err) throw err;

        if (result[0].count === 0) { // there is no data/records in the table
            const insertCustomers = `
        INSERT INTO customers (name, city) VALUES 
        ('Alice', 'London'),
        ('Bob', 'Paris');
      `;
            const insertOrders = `
        INSERT INTO orders (product_name, amount, customer_id) VALUES 
        ('Laptop', 1200, 1),
        ('Phone', 800, 2);
      `;

            db.query(insertCustomers, (err) => {
                if (err) throw err;
                db.query(insertOrders, (err) => {
                    if (err) throw err;
                    console.log("🧾 Sample data inserted!");
                    runOperations();
                });
            });
        } else {
            console.log("✅ Sample data already exists.");
            runOperations();
        }
    });
}

// -----------------------------
// Function to perform CRUD operations
// -----------------------------
function runOperations() {
    // 1️⃣ SELECT data from both tables
    const selectQuery = `
    SELECT customers.name, customers.city, orders.product_name, orders.amount
    FROM customers
    JOIN orders ON customers.customer_id = orders.customer_id;
  `;

    db.query(selectQuery, (err, results) => {
        if (err) throw err;
        console.log("\n📋 Initial Data:");
        console.table(results);
    });

    // 2️⃣ UPDATE customer’s city
    setTimeout(() => {
        const updateQuery = `UPDATE customers SET city = 'Berlin' WHERE name = 'Alice'`;
        db.query(updateQuery, (err, result) => {
            if (err) throw err;
            console.log(`✏️ Updated ${result.affectedRows} customer(s).`);
        });
    }, 1000);

    // 3️⃣ DELETE one order
    setTimeout(() => {
        const deleteQuery = `DELETE FROM orders WHERE product_name = 'Phone'`;
        db.query(deleteQuery, (err, result) => {
            if (err) throw err;
            console.log(`🗑️ Deleted ${result.affectedRows} order(s).`);
        });
    }, 2000);

    // 4️⃣ SELECT again to see changes
    setTimeout(() => {
        db.query(selectQuery, (err, results) => {
            if (err) throw err;
            console.log("\n📋 Final Data After Update & Delete:");
            console.table(results);
            db.end(); // close connection
        });
    }, 3000);
}
