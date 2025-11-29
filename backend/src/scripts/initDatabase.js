import pool from '../config/database.js';
import bcrypt from 'bcryptjs';

const initDatabase = async () => {
  try {
    console.log('Initializing database...');

    // Enable UUID extension
    await pool.query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp";');

    // Organizations table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS organizations (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        name VARCHAR(255) NOT NULL,
        plan_type VARCHAR(50) NOT NULL DEFAULT 'trial',
        owner_id UUID,
        current_guards_count INTEGER DEFAULT 0,
        current_clients_count INTEGER DEFAULT 0,
        current_shifts_this_month INTEGER DEFAULT 0,
        current_timesheets_this_month INTEGER DEFAULT 0,
        last_monthly_reset_date TIMESTAMP DEFAULT CURRENT_DATE,
        trial_ends_at TIMESTAMP,
        license_key VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Profiles table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS profiles (
        id UUID PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        first_name VARCHAR(100),
        last_name VARCHAR(100),
        role VARCHAR(50) NOT NULL DEFAULT 'guard',
        avatar_url TEXT,
        organization_id UUID REFERENCES organizations(id) ON DELETE SET NULL,
        timezone VARCHAR(50) DEFAULT 'UTC',
        date_format VARCHAR(20) DEFAULT 'MM/DD/YYYY',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Incidents table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS incidents (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        title VARCHAR(255) NOT NULL,
        description TEXT,
        incident_type VARCHAR(100),
        severity VARCHAR(50) DEFAULT 'low',
        status VARCHAR(50) DEFAULT 'open',
        location_address TEXT,
        latitude DECIMAL(10, 8),
        longitude DECIMAL(11, 8),
        reported_by UUID REFERENCES profiles(id),
        assigned_to UUID REFERENCES profiles(id),
        organization_id UUID REFERENCES organizations(id),
        occurred_at TIMESTAMP NOT NULL,
        resolved_at TIMESTAMP,
        images TEXT[],
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Shifts table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS shifts (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        title VARCHAR(255) NOT NULL,
        description TEXT,
        guard_id UUID REFERENCES profiles(id),
        client_id UUID REFERENCES profiles(id),
        organization_id UUID REFERENCES organizations(id),
        start_time TIMESTAMP NOT NULL,
        end_time TIMESTAMP NOT NULL,
        location_address TEXT,
        latitude DECIMAL(10, 8),
        longitude DECIMAL(11, 8),
        status VARCHAR(50) DEFAULT 'scheduled',
        hourly_rate DECIMAL(10, 2),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Timesheets table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS timesheets (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        shift_id UUID REFERENCES shifts(id),
        guard_id UUID REFERENCES profiles(id),
        organization_id UUID REFERENCES organizations(id),
        clock_in_time TIMESTAMP,
        clock_out_time TIMESTAMP,
        break_start_time TIMESTAMP,
        break_end_time TIMESTAMP,
        total_hours DECIMAL(5, 2),
        notes TEXT,
        status VARCHAR(50) DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(shift_id, guard_id)
      );
    `);

    // Communications table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS communications (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        title VARCHAR(255) NOT NULL,
        content TEXT,
        type VARCHAR(50) DEFAULT 'message',
        sender_id UUID REFERENCES profiles(id),
        recipient_id UUID REFERENCES profiles(id),
        organization_id UUID REFERENCES organizations(id),
        scheduled_for TIMESTAMP,
        sent_at TIMESTAMP,
        status VARCHAR(50) DEFAULT 'draft',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Tasks table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS tasks (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        title VARCHAR(255) NOT NULL,
        description TEXT,
        assigned_to UUID REFERENCES profiles(id),
        assigned_by UUID REFERENCES profiles(id),
        organization_id UUID REFERENCES organizations(id),
        due_date TIMESTAMP,
        priority VARCHAR(50) DEFAULT 'medium',
        status VARCHAR(50) DEFAULT 'pending',
        completed_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Clients table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS clients (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        company_name VARCHAR(255) NOT NULL,
        contact_person VARCHAR(255),
        email VARCHAR(255),
        phone VARCHAR(50),
        organization_id UUID REFERENCES organizations(id),
        address TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Invoices table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS invoices (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        invoice_number VARCHAR(100) UNIQUE NOT NULL,
        client_id UUID REFERENCES clients(id),
        organization_id UUID REFERENCES organizations(id),
        amount DECIMAL(10, 2) NOT NULL,
        tax_amount DECIMAL(10, 2) DEFAULT 0,
        total_amount DECIMAL(10, 2) NOT NULL,
        status VARCHAR(50) DEFAULT 'pending',
        due_date TIMESTAMP,
        paid_at TIMESTAMP,
        payment_method VARCHAR(50),
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Subscriptions table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS subscriptions (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        organization_id UUID REFERENCES organizations(id),
        plan_type VARCHAR(50) NOT NULL,
        status VARCHAR(50) DEFAULT 'active',
        current_period_start TIMESTAMP,
        current_period_end TIMESTAMP,
        cancel_at_period_end BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create indexes for better performance
    await pool.query('CREATE INDEX IF NOT EXISTS idx_profiles_organization_id ON profiles(organization_id);');
    await pool.query('CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);');
    await pool.query('CREATE INDEX IF NOT EXISTS idx_incidents_organization_id ON incidents(organization_id);');
    await pool.query('CREATE INDEX IF NOT EXISTS idx_incidents_reported_by ON incidents(reported_by);');
    await pool.query('CREATE INDEX IF NOT EXISTS idx_shifts_guard_id ON shifts(guard_id);');
    await pool.query('CREATE INDEX IF NOT EXISTS idx_shifts_organization_id ON shifts(organization_id);');
    await pool.query('CREATE INDEX IF NOT EXISTS idx_timesheets_guard_id ON timesheets(guard_id);');
    await pool.query('CREATE INDEX IF NOT EXISTS idx_communications_organization_id ON communications(organization_id);');
    await pool.query('CREATE INDEX IF NOT EXISTS idx_tasks_assigned_to ON tasks(assigned_to);');
    await pool.query('CREATE INDEX IF NOT EXISTS idx_clients_organization_id ON clients(organization_id);');

    console.log('Database initialized successfully!');
  } catch (error) {
    console.error('Database initialization failed:', error);
    throw error;
  }
};

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  initDatabase()
    .then(() => {
      console.log('Database setup complete');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Database setup failed:', error);
      process.exit(1);
    });
}

export default initDatabase;