import 'dotenv/config'; // untuk membaca API key dari file .env
import express from 'express'; // framework untuk membuat server API
import multer from 'multer'; // middleware untuk upload file (gambar, dokumen, audio)
import fs from 'fs/promises'; // untuk baca file secara async (tidak terlalu dipakai di sini)
import { GoogleGenAI } from '@google/genai'; // library resmi untuk akses Gemini API

const app = express(); // menyimpan aplikasi Express
const upload = multer(); // multer dipakai untuk menangani upload file
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }); 

const GEMINI_MODEL = "gemini-2.5-flash";

app.use(express.json());

const PORT = 3000;
app.listen(PORT, () => console.log(`Server ready on http://localhost:${PORT}`));

app.post('/generate-text', async (req, res) => {
    const { prompt } = req.body;
    try {
        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: prompt,
        });
        res.status(200).json({ response: response.text });
    } catch (e) {
        console.log(e);
        res.status(500).json({message: e.message});
    }
});

app.post('/generate-from-image', upload.single('image'), async (req, res) => {
    const { prompt } = req.body;
    const base64Image = req.file.buffer.toString('base64');

    try {
        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: [
                { text: prompt, type: 'text' },
                { inlineData: { data: base64Image, mimeType: req.file.mimetype } }
            ],
        });
        res.status(200).json({ response: response.text });
    } catch (e) {
        console.log(e);
        res.status(500).json({message: e.message});
    }
});

app.post('/generate-from-document', upload.single('document'), async (req, res) => {
    const { prompt } = req.body;
    const base64Document = req.file.buffer.toString('base64');

    try {
        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: [
                { text: prompt ?? 'Tolong buat ringkasan dari dokumen berikut', type: 'text' },
                { inlineData: { data: base64Document, mimeType: req.file.mimetype } }
            ],
        });
        res.status(200).json({ response: response.text });
    } catch (e) {
        console.log(e);
        res.status(500).json({message: e.message});
    }
});
app.post('/generate-from-audio', upload.single('audio'), async (req, res) => {
    const { prompt } = req.body;
    const base64Audio = req.file.buffer.toString('base64');

    try {
        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: [
                { text: prompt ?? 'Tolong buat transkrip dari rekaman berikut', type: 'text' },
                { inlineData: { data: base64Audio, mimeType: req.file.mimetype } }
            ],
        });
        res.status(200).json({ response: response.text });
    } catch (e) {
        console.log(e);
        res.status(500).json({message: e.message});
    }
});