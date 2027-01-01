const bcrypt = require('bcryptjs');

const TABLES = [
    `CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT DEFAULT 'student',
        roll_number TEXT,
        department TEXT,
        active_status INTEGER DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    // student_id is empty for anonymous grievances
    `CREATE TABLE IF NOT EXISTS grievances (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_id INTEGER,
        category TEXT NOT NULL,
        description TEXT NOT NULL,
        image_url TEXT,
        priority TEXT DEFAULT 'MEDIUM',
        status TEXT DEFAULT 'PENDING',
        deadline DATETIME,
        is_anonymous INTEGER DEFAULT 0,
        department TEXT,
        assigned_department TEXT,
        escalation_level TEXT,
        current_handler_role TEXT,
        current_handler_email TEXT,
        assigned_domain TEXT,
        forwarded_by TEXT,
        forwarded_at DATETIME,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (student_id) REFERENCES users(id)
    )`,
    `CREATE TABLE IF NOT EXISTS feedback (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        grievance_id INTEGER NOT NULL,
        rating INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 5),
        comment TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (grievance_id) REFERENCES grievances(id)
    )`,
    `CREATE TABLE IF NOT EXISTS grievance_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        grievance_id INTEGER NOT NULL,
        action TEXT NOT NULL,
        performed_by TEXT NOT NULL,
        performed_by_role TEXT NOT NULL,
        remarks TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS departments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT UNIQUE NOT NULL,
        code TEXT UNIQUE NOT NULL,
        hod_email TEXT,
        active INTEGER DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`
];

const DEPARTMENTS = [
    ['Computer Science Engineering', 'CSE'],
    ['Electronics and Communication Engineering', 'ECE'],
    ['Electrical and Electronics Engineering', 'EEE'],
    ['Mechanical Engineering', 'MECH'],
    ['Civil Engineering', 'CIVIL'],
    ['Information Technology', 'IT']
];

const hodEmail = (code) => `hod.${code.toLowerCase()}@adityatekkali.edu.in`;

const STAFF = [
    ['Admin', 'admin@smartgriev.com', 'admin', null],
    ['Principal', 'principal@adityatekkali.edu.in', 'principal', null],
    ...DEPARTMENTS.map(([, code]) => [`HOD ${code}`, hodEmail(code), 'department_admin', code]),
    ...['hostel', 'exam', 'maintenance', 'it', 'library', 'transport'].map((domain) => [
        `${domain} admin`, `${domain}.admin@adityatekkali.edu.in`, 'domain_admin', null
    ])
];

/**
 * Creates missing tables and columns, the departments, and (only when SEED_PASSWORD is set)
 * the staff accounts. Safe to run on every start: existing rows are never changed.
 */
async function prepareDatabase(run, all) {
    for (const sql of TABLES) await run(sql);

    const columns = (await all('PRAGMA table_info(grievances)')).map((column) => column.name);
    for (const name of ['assigned_department', 'escalation_level']) {
        if (!columns.includes(name)) await run(`ALTER TABLE grievances ADD COLUMN ${name} TEXT`);
    }

    for (const [name, code] of DEPARTMENTS) {
        await run('INSERT OR IGNORE INTO departments (name, code, hod_email) VALUES (?, ?, ?)', [name, code, hodEmail(code)]);
    }

    if (process.env.SEED_PASSWORD) {
        const password = await bcrypt.hash(process.env.SEED_PASSWORD, 10);
        for (const [name, email, role, department] of STAFF) {
            await run('INSERT OR IGNORE INTO users (name, email, password, role, department) VALUES (?, ?, ?, ?, ?)', [name, email, password, role, department]);
        }
    }
}

module.exports = { prepareDatabase };
