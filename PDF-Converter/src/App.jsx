import React, { useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import { Document, Packer, Paragraph, TextRun } from 'docx';
import { saveAs } from 'file-saver';


import pdfWorker from 'pdfjs-dist/build/pdf.worker.mjs?url';
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

function App() {
  const [loading, setLoading] = useState(false);
  const [previewText, setPreviewText] = useState([]);
  const [fileName, setFileName] = useState('');

  const processPdf = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setLoading(true);
    setFileName(file.name);
    
    try {
      const arrayBuffer = await file.arrayBuffer();
      const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
      const pdf = await loadingTask.promise;
      
      let extractedPages = [];
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map(item => item.str).join(' ');
        extractedPages.push(pageText);
      }
      setPreviewText(extractedPages);
    } catch (error) {
      console.error("PDF Error:", error);
      alert("Error reading PDF. Make sure it's not password protected.");
    } finally {
      setLoading(false);
    }
  };

  const downloadDocx = async () => {
    if (previewText.length === 0) return;

    setLoading(true);
    try {
      const doc = new Document({
        sections: [{
          children: previewText.map(text => 
            new Paragraph({
              children: [new TextRun({ text, size: 24, font: "Arial" })],
              spacing: { after: 200 } 
            })
          ),
        }],
      });

      const blob = await Packer.toBlob(doc);
      saveAs(blob, fileName.replace('.pdf', '.docx'));
    } catch (err) {
      console.error("DOCX Error:", err);
      alert("Failed to generate Word file.");
    } finally {
      setLoading(false);
    }
  };

  const resetApp = () => {
    setPreviewText([]);
    setFileName('');
  };

  return (
    <div style={{ maxWidth: '800px', margin: '50px auto', fontFamily: 'sans-serif', padding: '20px' }}>
      <h1 style={{ textAlign: 'center' }}>PDF to Word Converter</h1>
      <p style={{ textAlign: 'center', color: '#666' }}>100% Client-Side. No servers used.</p>

      {/* //upload field */}
      {!previewText.length && !loading && (
        <div style={{ border: '3px dashed #ddd', borderRadius: '15px', padding: '60px', textAlign: 'center' }}>
          <input type="file" accept=".pdf" onChange={processPdf} id="fileInput" hidden />
          <label htmlFor="fileInput" style={{ cursor: 'pointer', color: '#007bff', fontSize: '1.2rem', fontWeight: 'bold' }}>
            Click to upload PDF
          </label>
        </div>
      )}

      {/* Loading Indicator */}
      {loading && <div style={{ textAlign: 'center', fontSize: '1.5rem' }}>⏳ Processing...</div>}

      {/* Action Buttons & Preview */}
      {previewText.length > 0 && !loading && (
        <div>
          <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', justifyContent: 'center' }}>
            <button 
              onClick={downloadDocx}
              style={{ padding: '15px 30px', background: '#28a745', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}
            >
              📥 Download Word File (.docx)
            </button>
            <button 
              onClick={resetApp}
              style={{ padding: '15px 30px', background: '#dc3545', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
            >
              Reset
            </button>
          </div>

          <div style={{ padding: '20px', background: '#f9f9f9', border: '1px solid #eee', borderRadius: '8px', maxHeight: '400px', overflowY: 'auto' }}>
            <h3>Preview Content:</h3>
            {previewText.map((p, i) => (
              <p key={i} style={{ fontSize: '14px', borderBottom: '1px solid #eee', paddingBottom: '10px' }}>{p}</p>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;