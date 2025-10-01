import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { createWorker } from 'tesseract.js';
import fs from 'fs';
import path from 'path';
import os from 'os';

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Storage to OS temp directory, safe & auto-cleaned periodically by OS
const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, os.tmpdir()),
    filename: (req, file, cb) => {
      const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
      cb(null, `${unique}-${file.originalname}`);
    }
  }),
  fileFilter: (req, file, cb) => {
    const allowed = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/bmp', 'image/tiff'];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error('Unsupported file type'));
  },
  limits: { fileSize: 10 * 1024 * 1024 }
});

// Basic health
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// OCR endpoint
app.post('/api/ocr', upload.single('image'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No image uploaded' });
  }

  const language = (req.body && req.body.lang) || 'eng';
  const imagePath = req.file.path;

  const worker = await createWorker(language, 1, {
    logger: (m) => {
      // We don't stream progress over HTTP here; front-end will show local progress UI.
    }
  });

  try {
    const { data } = await worker.recognize(imagePath);
    await worker.terminate();

    res.json({
      text: data.text,
      confidence: data.confidence,
      language
    });
  } catch (error) {
    await worker.terminate().catch(() => {});
    res.status(500).json({ error: 'OCR failed', details: String(error?.message || error) });
  } finally {
    fs.promises.unlink(imagePath).catch(() => {});
  }
});

app.listen(PORT, () => {
  console.log(`OCR server listening on http://localhost:${PORT}`);
});


