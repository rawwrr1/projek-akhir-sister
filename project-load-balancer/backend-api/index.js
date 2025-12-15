const express = require('express');
const app = express();
const cors = require('cors');

// Gunakan port dari environment variable atau default 3000
const PORT = process.env.PORT || 3000;
// Ambil ID Server untuk identifikasi
const SERVER_ID = process.env.SERVER_ID || 'Unknown Service';

app.use(cors());
app.use(express.json());

// Simpan data di memori sementara (hilang kalau restart)
let posts = [
    { id: 1, title: 'Post Awal', content: 'Halo dari in-memory DB', server_id: 'Init' }
];

// --- ROUTES ---

// 1. Cek status server
app.get('/', (req, res) => {
    res.send(`Hello! This is ${SERVER_ID}`);
});

// 2. GET /api/posts (Membaca data)
app.get('/api/posts', (req, res) => {
    // LOG PENTING: Mencatat request masuk untuk bukti Load Balancing
    console.log(`[INFO] Request GET masuk ke: ${SERVER_ID} pada ${new Date().toLocaleTimeString()}`);

    res.status(200).json({
        status: 'success',
        server_id: SERVER_ID, // Frontend akan membaca ini
        data: posts
    });
});

// 3. POST /api/posts (Menambah data)
app.post('/api/posts', (req, res) => {
    const { title, content } = req.body;
    
    // Validasi sederhana
    if (!title || !content) {
        return res.status(400).json({ message: 'Title dan Content wajib diisi' });
    }

    const newPost = {
        id: posts.length + 100, // ID acak sederhana
        title,
        content,
        server_id: SERVER_ID // Menandai siapa yang menyimpan data ini
    };

    posts.push(newPost);
    
    console.log(`[INFO] Request POST sukses di: ${SERVER_ID}`);

    res.status(201).json(newPost);
});

// 4. DELETE /api/posts/:id (Hapus data)
app.delete('/api/posts/:id', (req, res) => {
    const id = parseInt(req.params.id);
    posts = posts.filter(p => p.id !== id);
    
    console.log(`[INFO] Request DELETE pada: ${SERVER_ID}`);
    res.status(200).json({ message: 'Post deleted' });
});

// --- JALANKAN SERVER ---
app.listen(PORT, () => {
    console.log(`Server ${SERVER_ID} berjalan di port ${PORT}`);
});