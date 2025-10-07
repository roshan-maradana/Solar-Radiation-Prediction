from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from .schemas import Features
import numpy as np
import joblib
import os

app = FastAPI(title="Radiation predictor API")

# Allow CORS from the frontend during development. In production restrict origins.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # change to your frontend URL in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MODEL_PATH = os.path.join(os.path.dirname(__file__), "..", "models", "model.pkl")

# Feature order must match the order used during training
FEATURE_ORDER = [
    "temperature_2m",
    "relative_humidity_2m",
    "precipitation_probability",
    "rain",
    "pressure_msl",
    "surface_pressure",
    "wind_speed_80m",
    "soil_temperature_6cm",
    "soil_moisture_1_to_3cm",
    "cloud_cover",
    "showers",
    "precipitation",
    "temperature_80m",
    "wind_direction_80m",
    "uv_index",
    "Fpar_500m",
    "LaiStdDev_500m",
    "Lai_500m"
]

model = None

@app.on_event("startup")
def load_model():
    global model
    if not os.path.exists(MODEL_PATH):
        raise RuntimeError(f"Model file not found at {MODEL_PATH}. Place model.pkl there.")
    model = joblib.load(MODEL_PATH)
    # Optionally print model info
    print("Model loaded:", type(model))

@app.post("/api/predict")
def predict(feat: Features):
    global model
    if model is None:
        raise HTTPException(status_code=500, detail="Model not loaded")

    # Build numpy array using FEATURE_ORDER
    x = np.array([[getattr(feat, k) for k in FEATURE_ORDER]], dtype=float)

    try:
        # If model is a pipeline with preprocessing, it will accept raw x
        pred = model.predict(x)
        # make sure pred is serializable
        prediction = float(pred[0])
        return {"prediction": prediction}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
