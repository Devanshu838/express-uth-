require('dotenv').config(); 
const express = require('express'); 
const jwt = require('jsonwebtoken'); 

const app = express();
app.use(express.json()); 

const PORT = 3000; 
const JWT_SECRET = process.env.JWT_SECRET; 


const users = [{ id: 1, username: 'alex', password: 'pass123' }];


app.post('/login', (req, res) => {
  const { username, password } = req.body;
  const user = users.find(u => u.username === username && u.password === password);

  if (!user) return res.status(401).json({ message: 'Invalid credentials' }); 
  const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '1h' });
  res.json({ token }); 
});

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization']; 
  const token = authHeader && authHeader.split(' ')[1]; 

  if (!token) return res.status(401).json({ message: 'Token required' }); 

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ message: 'Invalid token' }); 
    req.user = user; 
    next(); 
  });
};

app.get('/profile', authenticateToken, (req, res) => {
  res.json({ message: 'Welcome, authenticated user!', userId: req.user.id });
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
