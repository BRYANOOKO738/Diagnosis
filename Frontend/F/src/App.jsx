import { useState } from 'react';
import './App.css';

function App() {
  const [selectedImage, setSelectedImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleFileChange = (event) => {
    const file = event.target.files;
    if (file) {
      setSelectedImage(file);
      setPreviewUrl(URL.createObjectURL(file));
      setResult(null); 
    }
  };

  const handleAnalyze = async () => {
    if (!selectedImage) return;
    setLoading(true);
    
    const formData = new FormData();
    formData.append("file", selectedImage);

    try {
      // ⚠️ CHANGE THIS URL TO YOUR BACKEND URL WHEN YOU DEPLOY
      const apiUrl = "http://localhost:8000/predict"; 
      
      const response = await fetch(apiUrl, {
        method: "POST",
        body: formData,
      });
      
      const data = await response.json();
      setResult(data);
    } catch (error) {
      console.error("Error connecting to API:", error);
      setResult({ error: "Failed to connect to the AI server." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      <div className="header">
        <h1>AI Triage Scanner</h1>
        <p>Upload a Chest X-Ray to detect potential signs of Pneumonia.</p>
      </div>

      <div className="upload-area">
        <input 
          type="file" 
          accept="image/*" 
          onChange={handleFileChange} 
          className="file-input"
        />
      </div>

      {previewUrl && (
        <div className="image-preview">
          <img src={previewUrl} alt="X-Ray Preview" />
        </div>
      )}

      <button 
        className="analyze-button"
        onClick={handleAnalyze} 
        disabled={!selectedImage || loading}
      >
        {loading ? "Analyzing Scan..." : "Analyze X-Ray"}
      </button>

      {result && (
        <div className={`result-card ${result.error ? 'error' : result.diagnosis === 'NORMAL' ? 'success' : 'danger'}`}>
          {result.error ? (
            <h3 className="text-error">{result.error}</h3>
          ) : (
            <>
              <h2>Diagnosis: <span className={result.diagnosis === 'PNEUMONIA' ? 'text-pneumonia' : 'text-normal'}>
                {result.diagnosis}
              </span></h2>
              
              <p className="confidence-score">
                AI Confidence: <strong>{result.confidence}%</strong>
              </p>
              
              {result.warning && (
                <div className="warning-banner">
                  <span>⚠️</span> {result.warning}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default App;