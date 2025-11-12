import express from 'express';
import session from 'express-session';
import pgSession from 'connect-pg-simple';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.routes.js';

dotenv.config();
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
  origin: 'http://localhost:5173', // ubah sesuai frontend
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session store di Supabase Postgres
const PgSession = pgSession(session);
app.use(session({
  store: new PgSession({
    conString: process.env.SUPABASE_DB_URL,
    tableName: 'session'
  }),
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false, // true kalau HTTPS
    maxAge: 1000 * 60 * 60 * 2 // 2 jam
  }
}));

// Routes
app.use('/api/auth', authRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'Express + Supabase session auth working' });
});

app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});
