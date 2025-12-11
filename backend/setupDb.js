// backend/src/setupDb.js
import pool from "./db.js";

const createTablesQuery = `
  -- 1. Drop tables if they exist (Order matters due to foreign keys)
  DROP TABLE IF EXISTS bookings CASCADE;
  DROP TABLE IF EXISTS slots CASCADE;
  DROP TABLE IF EXISTS doctors CASCADE;

  -- 2. Create Doctors Table
  CREATE TABLE doctors (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    specialization VARCHAR(100) DEFAULT 'General Physician'
  );

  -- 3. Create Slots Table
  -- We include a "version" column for potential Optimistic Concurrency Control
  CREATE TABLE slots (
    id SERIAL PRIMARY KEY,
    doctor_id INTEGER REFERENCES doctors(id) ON DELETE CASCADE,
    start_time TIMESTAMP NOT NULL,
    is_booked BOOLEAN DEFAULT FALSE,
    version INTEGER DEFAULT 0,
    CONSTRAINT unique_doctor_time UNIQUE (doctor_id, start_time)
  );

  -- 4. Create Bookings Table
  CREATE TABLE bookings (
    id SERIAL PRIMARY KEY,
    slot_id INTEGER REFERENCES slots(id) ON DELETE CASCADE,
    patient_name VARCHAR(255) NOT NULL,
    status VARCHAR(20) DEFAULT 'CONFIRMED', -- PENDING, CONFIRMED, FAILED
    created_at TIMESTAMP DEFAULT NOW()
  );

  -- 5. Seed Initial Data (So we have something to test)
  INSERT INTO doctors (name, specialization) VALUES 
    ('Dr. House', 'Diagnostician'),
    ('Dr. Strange', 'Surgeon'),
    ('Dr. Who', 'Time Specialist');
`;

const setup = async () => {
  try {
    console.log("⏳ Creating tables...");
    await pool.query(createTablesQuery);
    console.log("✅ Tables created and data seeded successfully!");
  } catch (err) {
    console.error("❌ Error setting up DB:", err);
  } finally {
    await pool.end();
  }
};

setup();
