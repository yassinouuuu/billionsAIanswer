const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'data.json');

app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public')); // Serve frontend files from 'public' folder

// Helper: Read data
function readData() {
  try {
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading data file', err);
    return [];
  }
}

// Helper: Save data
function saveData(data) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error('Error saving data file', err);
    return false;
  }
}

// Basic Intelligence Search Level 1 Route
app.post('/api/chat', (req, res) => {
  const userText = (req.body.question || '').toLowerCase().trim();
  if (!userText) {
    return res.json({ answer: "عذراً، لم أفهم سؤالك. هل يمكنك التوضيح؟" });
  }

  const data = readData();
  const words = userText.split(/\s+/);
  
  let bestMatch = null;
  let maxScore = 0;

  // Simple keyword matching
  data.forEach(item => {
    let score = 0;
    const keywords = item.keywords.map(k => k.toLowerCase());
    
    words.forEach(word => {
        if(keywords.some(k => k.includes(word) || word.includes(k))) {
            score++;
        }
    });

    if (score > maxScore) {
      maxScore = score;
      bestMatch = item;
    }
  });

  if (bestMatch && maxScore > 0) {
    res.json({ answer: bestMatch.answer });
  } else {
    // Save unanswered question? (Bonus logic for admin panel later)
    res.json({ answer: "عذراً، لم أجد إجابة مناسبة لسؤالك. سيتم تحويله للدعم الفني." });
  }
});

// Admin Panel endpoints
app.get('/api/admin/qa', (req, res) => {
  const data = readData();
  res.json(data);
});

app.post('/api/admin/qa', (req, res) => {
  const newItem = req.body;
  const data = readData();
  newItem.id = Date.now(); // Simple ID generation
  data.push(newItem);
  if (saveData(data)) {
    res.json({ success: true, item: newItem });
  } else {
    res.status(500).json({ error: 'Failed to save data' });
  }
});

app.delete('/api/admin/qa/:id', (req, res) => {
  const id = parseInt(req.params.id);
  let data = readData();
  data = data.filter(item => item.id !== id);
  if (saveData(data)) {
    res.json({ success: true });
  } else {
    res.status(500).json({ error: 'Failed to save data' });
  }
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
