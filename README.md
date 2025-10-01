# Image to Text OCR (React + Node)

A simple full-stack app for extracting text from images using Tesseract.js.

## Features
- Upload via click or drag-and-drop with preview
- Server-side OCR using Tesseract.js
- Language selection (eng, spa, fra, deu, ita)
- Upload progress, confidence display
- Copy and download extracted text
- Clean, modern UI

## Project Structure
```
backend/  # Node + Express API with OCR
frontend/ # Vite + React UI
```

## Prerequisites
- Node.js 18+
- npm (or yarn/pnpm)

## Setup
### Backend
```bash
cd backend
npm install
npm run dev
# server on http://localhost:4000
```

### Frontend
```bash
cd frontend
npm install
# Optional: set API base
# echo VITE_API_BASE=http://localhost:4000 > .env
npm run dev
# app on http://localhost:5173
```

If you host the backend elsewhere, set `VITE_API_BASE` in `frontend/.env`.

## Usage
1. Open the frontend.
2. Drag-and-drop or select an image.
3. Choose language and click "Extract Text".
4. Copy or download the result.

## Notes
- Max upload size: 10 MB; supported: PNG/JPG/WEBP/BMP/TIFF.
- For additional languages, provide the `lang` code supported by Tesseract.js.

## License
MIT
