import React, { useCallback, useMemo, useRef, useState } from 'react'
import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000'

function formatConfidence(value) {
  if (typeof value !== 'number' || Number.isNaN(value)) return '—'
  return `${Math.round(value)}%`
}

export default function App() {
  const [file, setFile] = useState(null)
  const [imageUrl, setImageUrl] = useState('')
  const [dragOver, setDragOver] = useState(false)
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [resultText, setResultText] = useState('')
  const [confidence, setConfidence] = useState(null)
  const [error, setError] = useState('')
  const [lang, setLang] = useState('eng')
  const inputRef = useRef(null)

  const onFileSelected = useCallback((f) => {
    if (!f) return
    setFile(f)
    setError('')
    const url = URL.createObjectURL(f)
    setImageUrl(url)
  }, [])

  const handleFileInput = (e) => {
    const f = e.target.files?.[0]
    if (f) onFileSelected(f)
  }

  const onDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    const f = e.dataTransfer.files?.[0]
    if (f) onFileSelected(f)
  }

  const onDragOver = (e) => {
    e.preventDefault()
    setDragOver(true)
  }

  const onDragLeave = (e) => {
    e.preventDefault()
    setDragOver(false)
  }

  const canSubmit = useMemo(() => !!file && !loading, [file, loading])

  const submit = async () => {
    if (!file) return
    setLoading(true)
    setProgress(0)
    setResultText('')
    setConfidence(null)
    setError('')
    try {
      const form = new FormData()
      form.append('image', file)
      form.append('lang', lang)

      const res = await axios.post(`${API_BASE}/api/ocr`, form, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (evt) => {
          if (!evt.total) return
          const p = Math.round((evt.loaded / evt.total) * 100)
          setProgress(p)
        }
      })

      setResultText(res.data?.text || '')
      setConfidence(res.data?.confidence ?? null)
    } catch (err) {
      setError(err?.response?.data?.error || err?.message || 'Upload failed')
    } finally {
      setLoading(false)
    }
  }

  const copyText = async () => {
    try {
      await navigator.clipboard.writeText(resultText)
    } catch {}
  }

  const downloadText = () => {
    const blob = new Blob([resultText], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'ocr-result.txt'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="app">
      <header className="header">
        <h1>Image to Text OCR</h1>
        <p>Upload an image to extract text with OCR.</p>
      </header>

      <section
        className={`dropzone ${dragOver ? 'drag' : ''}`}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onClick={() => inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleFileInput}
          hidden
        />
        {imageUrl ? (
          <img className="preview" src={imageUrl} alt="preview" />
        ) : (
          <div className="placeholder">
            <span className="icon">📄</span>
            <p>
              Drag and drop an image here, or <span className="link">browse</span>
            </p>
            <small>PNG, JPG, WEBP, BMP, TIFF (max 10 MB)</small>
          </div>
        )}
      </section>

      <div className="controls">
        <label className="lang">
          Language
          <select value={lang} onChange={(e) => setLang(e.target.value)}>
            <option value="eng">English</option>
            <option value="spa">Spanish</option>
            <option value="fra">French</option>
            <option value="deu">German</option>
            <option value="ita">Italian</option>
          </select>
        </label>
        <button className="primary" onClick={submit} disabled={!canSubmit}>
          {loading ? 'Processing…' : 'Extract Text'}
        </button>
      </div>

      {loading && (
        <div className="progress">
          <div className="bar" style={{ width: `${progress}%` }} />
          <span>{progress}%</span>
        </div>
      )}

      {error && <div className="error">{error}</div>}

      {resultText && (
        <section className="result">
          <div className="result-header">
            <h2>Extracted Text</h2>
            <div className="spacer" />
            <span className="confidence">Confidence: {formatConfidence(confidence)}</span>
            <button onClick={copyText}>Copy</button>
            <button onClick={downloadText}>Download</button>
          </div>
          <textarea value={resultText} readOnly rows={12} />
        </section>
      )}

      <footer className="footer">
        <span>Powered by Tesseract.js</span>
      </footer>
    </div>
  )
}


