require('dotenv').config();
const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const { open } = require('sqlite');
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Global database variable
let db;

// Database initialization
async function initDatabase() {
  db = await open({
    filename: process.env.DB_PATH || './linkedin-automator.db',
    driver: sqlite3.Database
  });

  console.log(' Database connected');

  // Create all tables
  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      full_name TEXT,
      phone TEXT,
      linkedin_url TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS jobs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER DEFAULT 1,
      title TEXT,
      company TEXT,
      location TEXT,
      salary TEXT,
      description TEXT,
      requirements TEXT,
      job_url TEXT UNIQUE,
      status TEXT DEFAULT 'saved',
      applied_at DATETIME,
      posted_date TEXT,
      applicant_count TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS resumes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER DEFAULT 1,
      job_id INTEGER,
      is_base_resume BOOLEAN DEFAULT 0,
      file_path TEXT,
      file_name TEXT,
      match_score INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (job_id) REFERENCES jobs(id)
    );

    CREATE TABLE IF NOT EXISTS cover_letters (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER DEFAULT 1,
      job_id INTEGER,
      content TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (job_id) REFERENCES jobs(id)
    );

    CREATE TABLE IF NOT EXISTS salary_data (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      job_id INTEGER,
      market_average INTEGER,
      min_salary INTEGER,
      max_salary INTEGER,
      percentile_25 INTEGER,
      percentile_50 INTEGER,
      percentile_75 INTEGER,
      data_source TEXT,
      location TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (job_id) REFERENCES jobs(id)
    );

    CREATE TABLE IF NOT EXISTS network_connections (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER DEFAULT 1,
      linkedin_profile_url TEXT,
      full_name TEXT,
      title TEXT,
      company TEXT,
      connection_status TEXT DEFAULT 'pending',
      message_sent TEXT,
      connected_at DATETIME,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS application_analytics (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER DEFAULT 1,
      date DATE,
      applications_sent INTEGER DEFAULT 0,
      responses_received INTEGER DEFAULT 0,
      interviews_scheduled INTEGER DEFAULT 0,
      rejections INTEGER DEFAULT 0,
      avg_response_time_hours REAL,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS ai_responses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER DEFAULT 1,
      context TEXT,
      response_type TEXT,
      generated_response TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
  `);

  console.log(' Database tables created');
}

// File upload configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads/resumes/'));
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname);
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10485760 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.pdf', '.doc', '.docx'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF, DOC, and DOCX allowed.'));
    }
  }
});

// ============ ROUTES ============
// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// ============ JOB ROUTES ============
app.post('/api/jobs', async (req, res) => {
  try {
    const { userId = 1, title, company, location, salary, description, requirements, jobUrl, status, appliedAt } = req.body;

    const result = await db.run(
      `INSERT INTO jobs (user_id, title, company, location, salary, description, requirements, job_url, status, applied_at) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId, title, company, location, salary, description, requirements, jobUrl, status, appliedAt || new Date().toISOString()]
    );

    res.json({ success: true, jobId: result.lastID });
  } catch (error) {
    console.error('Error creating job:', error);
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/jobs', async (req, res) => {
  try {
    const { userId = 1, status } = req.query;
    let query = 'SELECT * FROM jobs WHERE user_id = ?';
    const params = [userId];

    if (status) {
      query += ' AND status = ?';
      params.push(status);
    }

    query += ' ORDER BY created_at DESC';
    const jobs = await db.all(query, params);
    res.json(jobs);
  } catch (error) {
    console.error('Error fetching jobs:', error);
    res.status(500).json({ error: error.message });
  }
});

app.patch('/api/jobs/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    await db.run('UPDATE jobs SET status = ? WHERE id = ?', [status, id]);
    res.json({ success: true });
  } catch (error) {
    console.error('Error updating job:', error);
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/jobs/:id', async (req, res) => {
  try {
    await db.run('DELETE FROM jobs WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting job:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============ RESUME ROUTES ============
app.post('/api/resume/upload', upload.single('resume'), async (req, res) => {
  try {
    const { userId = 1, isBaseResume = 1 } = req.body;

    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const result = await db.run(
      'INSERT INTO resumes (user_id, is_base_resume, file_path, file_name) VALUES (?, ?, ?, ?)',
      [userId, isBaseResume, req.file.path, req.file.originalname]
    );

    res.json({
      success: true,
      resumeId: result.lastID,
      filePath: req.file.path,
      fileName: req.file.originalname
    });
  } catch (error) {
    console.error('Error uploading resume:', error);
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/resume/base', async (req, res) => {
  try {
    const { userId = 1 } = req.query;
    const resume = await db.get(
      'SELECT * FROM resumes WHERE user_id = ? AND is_base_resume = 1 ORDER BY created_at DESC LIMIT 1',
      [userId]
    );
    res.json(resume || null);
  } catch (error) {
    console.error('Error fetching base resume:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============ AI ROUTES ============
app.post('/api/ai/prepare-application', async (req, res) => {
  try {
    const { title, company, description, userId = 1 } = req.body;

    const baseResume = await db.get(
      'SELECT * FROM resumes WHERE user_id = ? AND is_base_resume = 1 ORDER BY created_at DESC LIMIT 1',
      [userId]
    );

    if (!baseResume) {
      return res.status(400).json({ error: 'No base resume found. Please upload a resume first.' });
    }

    // TODO: Integrate with OpenAI API
    // For now, return mock data
    const coverLetter = `Dear Hiring Manager at ${company},

I am excited to apply for the ${title} position. With my background and skills, I am confident I can contribute significantly to your team.

Best regards`;

    res.json({
      resume: baseResume.file_path,
      coverLetter,
      matchScore: 85
    });
  } catch (error) {
    console.error('Error preparing application:', error);
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/ai/optimize-resume', async (req, res) => {
  try {
    const { resumeText, jobDescription } = req.body;

    // TODO: OpenAI integration
    res.json({
      optimizedResume: resumeText,
      matchScore: 78,
      suggestions: [
        'Add more quantifiable achievements',
        'Include keywords from job description',
        'Highlight relevant technical skills'
      ]
    });
  } catch (error) {
    console.error('Error optimizing resume:', error);
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/ai/generate-cover-letter', async (req, res) => {
  try {
    const { jobTitle, company, jobDescription, tone = 'professional' } = req.body;

    const coverLetter = `Dear Hiring Manager,

I am writing to express my strong interest in the ${jobTitle} position at ${company}. Your company's commitment to innovation aligns perfectly with my professional goals.

Best regards`;

    res.json({ coverLetter });
  } catch (error) {
    console.error('Error generating cover letter:', error);
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/ai/generate-response', async (req, res) => {
  try {
    const { context, messageType, keyPoints } = req.body;

    const responses = [
      'Thank you for connecting! I noticed your experience in this field and would love to learn more.',
      'I appreciate you taking the time to review my application. I\'m excited about this opportunity.',
      'I\'d love to learn more about opportunities at your company and how I can contribute.'
    ];

    res.json({ responses });
  } catch (error) {
    console.error('Error generating response:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============ ANALYTICS ROUTES ============
app.get('/api/analytics/dashboard', async (req, res) => {
  try {
    const { userId = 1 } = req.query;

    const stats = await db.get(`
      SELECT 
        COUNT(*) as total_applications,
        SUM(CASE WHEN status = 'applied' THEN 1 ELSE 0 END) as pending,
        SUM(CASE WHEN status = 'interviewing' THEN 1 ELSE 0 END) as interviews,
        SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejections,
        SUM(CASE WHEN status = 'accepted' THEN 1 ELSE 0 END) as offers
      FROM jobs WHERE user_id = ?
    `, [userId]);

    const recentApplications = await db.all(`
      SELECT DATE(applied_at) as date, COUNT(*) as count
      FROM jobs
      WHERE user_id = ? AND applied_at IS NOT NULL
      GROUP BY DATE(applied_at)
      ORDER BY date DESC
      LIMIT 30
    `, [userId]);

    const topCompanies = await db.all(`
      SELECT company, COUNT(*) as applications
      FROM jobs
      WHERE user_id = ?
      GROUP BY company
      ORDER BY applications DESC
      LIMIT 10
    `, [userId]);

    const avgResponseTime = await db.get(`
      SELECT AVG(
        JULIANDAY(datetime('now')) - JULIANDAY(applied_at)
      ) * 24 as avg_hours
      FROM jobs
      WHERE user_id = ? AND status != 'applied'
    `, [userId]);

    res.json({
      stats,
      recentApplications,
      topCompanies,
      avgResponseTime: avgResponseTime?.avg_hours || 0
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/analytics/success-rate', async (req, res) => {
  try {
    const { userId = 1 } = req.query;

    const data = await db.get(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'interviewing' THEN 1 ELSE 0 END) as interviews,
        SUM(CASE WHEN status = 'accepted' THEN 1 ELSE 0 END) as offers
      FROM jobs WHERE user_id = ?
    `, [userId]);

    const total = data.total || 1;
    const interviewRate = ((data.interviews || 0) / total * 100).toFixed(1);
    const offerRate = ((data.offers || 0) / total * 100).toFixed(1);

    res.json({
      totalApplications: data.total || 0,
      interviews: data.interviews || 0,
      offers: data.offers || 0,
      interviewRate: parseFloat(interviewRate),
      offerRate: parseFloat(offerRate)
    });
  } catch (error) {
    console.error('Error fetching success rate:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============ SALARY ROUTES ============
app.post('/api/salary/research', async (req, res) => {
  try {
    const { jobTitle, location, experience } = req.body;

    // TODO: Integrate with real salary APIs
    const salaryData = {
      marketAverage: 120000,
      minSalary: 95000,
      maxSalary: 155000,
      percentile25: 105000,
      percentile50: 120000,
      percentile75: 135000,
      location,
      jobTitle,
      dataSource: 'Mock Data - Integrate real API',
      recommendations: [
        'Your experience level suggests targeting 75th percentile',
        'Companies in this area typically pay 10% above national average',
        'Consider total compensation including equity and benefits'
      ]
    };

    res.json(salaryData);
  } catch (error) {
    console.error('Error researching salary:', error);
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/salary/scripts', async (req, res) => {
  try {
    const { currentOffer, targetSalary, experience = '5' } = req.query;

    const scripts = [
      {
        scenario: 'Initial Offer Response',
        script: `Thank you for the offer! I'm excited about the opportunity. Based on my research and experience, I was hoping for a salary in the range of $${targetSalary}. Is there flexibility in the compensation package?`
      },
      {
        scenario: 'Counter Offer',
        script: `I appreciate the offer of $${currentOffer}. Given my ${experience} years of experience and the market rate for this role, I'd like to discuss a salary of $${targetSalary}. Can we find a middle ground?`
      },
      {
        scenario: 'Total Compensation Discussion',
        script: `While the base salary is important, I'm also interested in understanding the complete compensation package, including equity, bonuses, and benefits. Could we discuss the full offer?`
      }
    ];

    res.json({ scripts });
  } catch (error) {
    console.error('Error generating salary scripts:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============ NETWORK ROUTES ============
app.post('/api/network/connections', async (req, res) => {
  try {
    const { userId = 1, linkedinProfileUrl, fullName, title, company, messageSent, notes } = req.body;

    const result = await db.run(
      `INSERT INTO network_connections (user_id, linkedin_profile_url, full_name, title, company, message_sent, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [userId, linkedinProfileUrl, fullName, title, company, messageSent, notes]
    );

    res.json({ success: true, connectionId: result.lastID });
  } catch (error) {
    console.error('Error adding connection:', error);
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/network/connections', async (req, res) => {
  try {
    const { userId = 1, status } = req.query;

    let query = 'SELECT * FROM network_connections WHERE user_id = ?';
    const params = [userId];

    if (status) {
      query += ' AND connection_status = ?';
      params.push(status);
    }

    query += ' ORDER BY created_at DESC';
    const connections = await db.all(query, params);
    res.json(connections);
  } catch (error) {
    console.error('Error fetching connections:', error);
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/network/generate-message', async (req, res) => {
  try {
    const { targetProfile, messageType } = req.body;

    const messages = [
      `Hi ${targetProfile.name}, I noticed your experience in ${targetProfile.company}. I'd love to connect and learn more about your work in ${targetProfile.field}.`,
      `Hello ${targetProfile.name}, I'm impressed by your background in ${targetProfile.field}. I'm currently exploring opportunities in this space and would appreciate connecting with you.`,
      `Hi ${targetProfile.name}, I came across your profile while researching ${targetProfile.company}. Your experience resonates with my career goals, and I'd value the opportunity to connect.`
    ];

    res.json({ messages });
  } catch (error) {
    console.error('Error generating message:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============ STATS ROUTES ============
app.get('/api/stats/overview', async (req, res) => {
  try {
    const { userId = 1 } = req.query;
    const today = new Date().toISOString().split('T')[0];

    const todayCount = await db.get(
      'SELECT COUNT(*) as count FROM jobs WHERE user_id = ? AND DATE(applied_at) = ?',
      [userId, today]
    );

    const totalCount = await db.get(
      'SELECT COUNT(*) as count FROM jobs WHERE user_id = ? AND status = "applied"',
      [userId]
    );

    res.json({
      todayCount: todayCount.count || 0,
      totalCount: totalCount.count || 0
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ error: error.message });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Initialize database and start server
initDatabase()
  .then(() => {
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      console.log(`
╔════════════════════════════════════════╗
║  🚀 LinkedIn Automator API Server     ║
║                                        ║
║  Status: Running                       ║
║  Port: ${PORT}                            ║
║  URL: http://localhost:${PORT}            ║
║                                        ║
║  Endpoints:                            ║
║  - GET  /api/health                    ║
║  - POST /api/jobs                      ║
║  - GET  /api/jobs                      ║
║  - POST /api/resume/upload             ║
║  - GET  /api/analytics/dashboard       ║
║  - POST /api/salary/research           ║
║  - GET  /api/network/connections       ║
╚════════════════════════════════════════╝
      `);
    });
  })
  .catch(err => {
    console.error('Failed to initialize database:', err);
    process.exit(1);
  });

module.exports = app;
