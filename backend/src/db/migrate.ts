import { pool } from "./pool";

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  role VARCHAR(30) NOT NULL CHECK (role IN ('technician', 'supervisor', 'admin')),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS assets (
  id SERIAL PRIMARY KEY,
  asset_tag VARCHAR(60) UNIQUE NOT NULL,
  name VARCHAR(150) NOT NULL,
  category VARCHAR(80) NOT NULL,
  location VARCHAR(120),
  install_date DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'operational' CHECK (status IN ('operational', 'under_maintenance', 'breakdown', 'retired')),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS spare_parts (
  id SERIAL PRIMARY KEY,
  part_name VARCHAR(150) NOT NULL,
  part_number VARCHAR(60) UNIQUE,
  quantity_in_stock INTEGER NOT NULL DEFAULT 0,
  reorder_threshold INTEGER NOT NULL DEFAULT 5
);

CREATE TABLE IF NOT EXISTS maintenance_requests (
  id SERIAL PRIMARY KEY,
  asset_id INTEGER REFERENCES assets(id) ON DELETE CASCADE,
  reported_by INTEGER REFERENCES users(id),
  assigned_to INTEGER REFERENCES users(id),
  issue_description TEXT NOT NULL,
  request_type VARCHAR(20) NOT NULL CHECK (request_type IN ('scheduled', 'breakdown')),
  status VARCHAR(30) NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'completed', 'cancelled')),
  due_date DATE,
  created_at TIMESTAMP DEFAULT NOW(),
  completed_at TIMESTAMP
);

CREATE TABLE IF NOT EXISTS service_records (
  id SERIAL PRIMARY KEY,
  asset_id INTEGER REFERENCES assets(id) ON DELETE CASCADE,
  maintenance_request_id INTEGER REFERENCES maintenance_requests(id),
  performed_by INTEGER REFERENCES users(id),
  service_date DATE NOT NULL,
  description TEXT,
  parts_used INTEGER[] DEFAULT '{}',
  cost NUMERIC(10,2)
);
`;

async function migrate() {
  await pool.query(SCHEMA);
  console.log("Migration complete.");
  await pool.end();
}

migrate().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
