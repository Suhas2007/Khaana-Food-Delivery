const express = require('express');
const cors = require('cors');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Initialize Supabase client
const SUPABASE_URL = 'https://xnazhpgugjrxcpdrhseh.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhuYXpocGd1Z2pyeGNwZHJoc2VoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ4MTM0ODksImV4cCI6MjA5MDM4OTQ4OX0.9uU-Tpj5sVAIvrnfBtSgwrd0kto3z97a5SSPvlZiVcg';
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

console.log('Connected to Supabase!');

// Login endpoint
app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('email', email)
        .eq('password', password)
        .single();

    if (error || !data) {
        return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    res.json({ success: true, message: 'Login successful!' });
});

// Register endpoint
app.post('/api/register', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const { data, error } = await supabase
        .from('users')
        .insert([{ email, password }]);

    if (error) {
        console.error(error.message);
        if (error.code === '23505') {
            return res.status(409).json({ success: false, message: 'Account with this email already exists' });
        }
        return res.status(500).json({ success: false, message: 'Database error: ' + error.message });
    }

    res.status(201).json({ success: true, message: 'Account created successfully! You can now log in.' });
});

app.listen(PORT, () => {
    console.log(`Server is running! Open your browser to http://localhost:${PORT}`);
});
