import bcrypt from 'bcrypt';
import supabase from '../utils/supabaseClient.js';

export const register = async (req, res) => {
  try {
    const { username, password } = req.body;

    // Cek apakah user sudah ada
    const { data: existingUser } = await supabase
      .from('users')
      .select('*')
      .eq('username', username)
      .single();

    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Simpan ke Supabase
    const { error } = await supabase
      .from('users')
      .insert([{ username, password: hashedPassword }]);

    if (error) throw error;

    res.status(201).json({ message: 'User registered successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    // Ambil user dari Supabase
    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('username', username)
      .single();

    if (error || !user) {
      return res.status(400).json({ message: 'Invalid username or password' });
    }

    // const valid = await bcrypt.compare(password, user.password);
    // if(!valid)
    if (user.password !== password) {
      return res.status(400).json({ message: 'Invalid username or password' });
    }

    // Simpan session
    req.session.userId = user.id;
    req.session.username = user.username;

    res.json({ message: 'Login successful', user: { username: user.username } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const logout = (req, res) => {
  req.session.destroy(err => {
    if (err) return res.status(500).json({ error: 'Failed to logout' });
    res.clearCookie('connect.sid');
    res.json({ message: 'Logout successful' });
  });
};

export const profile = async (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  res.json({
    message: 'Authenticated',
    user: {
      id: req.session.userId,
      username: req.session.username
    }
  });
};
