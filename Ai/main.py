from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from transformers import pipeline
from PIL import Image
import io

app = FastAPI()

# Allow your React app to talk to this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

print("Fetching pre-trained Medical AI... (Takes ~60 seconds on startup)")
classifier = pipeline("image-classification", model="nickmuchi/vit-finetuned-chest-xray-pneumonia")
print("✅ AI is ready!")

@app.post("/predict")
async def predict_xray(file: UploadFile = File(...)):
    # Read image
    contents = await file.read()
    image = Image.open(io.BytesIO(contents)).convert("RGB")
    
    # Run Prediction
    results = classifier(image)
    top_prediction = results
    
    # Format Results
    diagnosis = str(top_prediction['label']).upper()
    confidence = top_prediction['score'] * 100
    
    return {
        "diagnosis": diagnosis,
        "confidence": round(confidence, 2),
        "warning": "Low confidence. Manual review strongly recommended." if confidence < 75.0 else None
    }