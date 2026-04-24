# main.py
from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastai.vision.all import *
import io

app = FastAPI()

# Enable CORS so your React frontend can communicate with this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict this to your Vercel URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load the trained model
try:
    learn_inf = load_learner('pneumonia_model.pkl')
    print("Model loaded successfully.")
except Exception as e:
    print(f"Error loading model. Ensure 'pneumonia_model.pkl' is in the directory. Error: {e}")

@app.post("/predict")
async def predict_xray(file: UploadFile = File(...)):
    # Read the image sent from the frontend
    contents = await file.read()
    img = PILImage.create(io.BytesIO(contents))
    
    # Run the prediction
    pred_class, pred_idx, probabilities = learn_inf.predict(img)
    confidence = probabilities[pred_idx].item() * 100
    
    # Return the diagnosis and confidence level as JSON
    return {
        "diagnosis": pred_class.upper(),
        "confidence": round(confidence, 2),
        "warning": "Low confidence. Manual review strongly recommended." if confidence < 75.0 else None
    }