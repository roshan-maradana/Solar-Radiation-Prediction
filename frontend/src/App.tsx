import React, { useState } from "react";

/**
 * Keys & order MUST match the training order in your model.
 * Keep this list in sync with backend.FEATURE_ORDER
 */
const FEATURE_ORDER = [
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
  "Lai_500m",
] as const;

type FeatureKey = typeof FEATURE_ORDER[number];

type FormState = Record<FeatureKey, string>;

const defaultState: FormState = FEATURE_ORDER.reduce((acc, k) => {
  acc[k] = "";
  return acc;
}, {} as FormState);

export default function App() {
  const [form, setForm] = useState<FormState>(defaultState);
  const [loading, setLoading] = useState(false);
  const [prediction, setPrediction] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onChange = (key: FeatureKey, value: string) =>
    setForm((s) => ({ ...s, [key]: value }));

  const validateAllNumeric = () => {
    for (const k of FEATURE_ORDER) {
      if (form[k].trim() === "" || Number.isNaN(Number(form[k]))) return false;
    }
    return true;
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);
    setPrediction(null);

    if (!validateAllNumeric()) {
      setError("Please enter valid numeric values for all fields.");
      return;
    }

    setLoading(true);
    try {
      // backend base URL (set via .env VITE_API_BASE or defaults to /api)
      const base = import.meta.env.VITE_API_BASE || "";
      // Build payload using same keys — ensure numbers parsed
      const payload: Record<string, number> = {};
      for (const k of FEATURE_ORDER) payload[k] = Number(form[k]);

      const res = await fetch(`${base}/api/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const txt = await res.text();
        throw new Error(txt || `Server error ${res.status}`);
      }
      const data = await res.json();
      if (typeof data.prediction !== "number") {
        throw new Error("Invalid response from server");
      }
      setPrediction(data.prediction);
    } catch (err: any) {
      setError(err.message || "Request failed");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setForm({ ...defaultState });
    setPrediction(null);
    setError(null);
  };

  // friendly labels (you can localize / refine)
  const labels: Record<FeatureKey, string> = {
    temperature_2m: "Temperature 2m (°C)",
    relative_humidity_2m: "Relative humidity 2m (%)",
    precipitation_probability: "Precipitation probability (%)",
    rain: "Rain (mm)",
    pressure_msl: "Pressure MSL (hPa)",
    surface_pressure: "Surface pressure (hPa)",
    wind_speed_80m: "Wind speed 80m (km/h)",
    soil_temperature_6cm: "Soil temp 6cm (°C)",
    soil_moisture_1_to_3cm: "Soil moisture 1–3cm (m³/m³)",
    cloud_cover: "Cloud cover (%)",
    showers: "Showers (mm)",
    precipitation: "Precipitation (mm)",
    temperature_80m: "Temperature 80m (°C)",
    wind_direction_80m: "Wind direction 80m (°)",
    uv_index: "UV index",
    Fpar_500m: "Fpar_500m",
    LaiStdDev_500m: "LaiStdDev_500m",
    Lai_500m: "Lai_500m",
  };

  return (
    <div className="app-root">
      <header className="app-header">
        <h1>🌍 Terrestrial Radiation Predictor</h1>
        <div className="small">Enter the environmental features — model returns predicted radiation</div>
      </header>

      <main className="card">
        <form onSubmit={(e) => handleSubmit(e)}>
          <div className="form-grid">
            {FEATURE_ORDER.map((k) => (
              <label key={k}>
                {labels[k]}
                <input
                  type="number"
                  value={form[k]}
                  onChange={(e) => onChange(k, e.target.value)}
                  step="any"
                />
              </label>
            ))}
          </div>

          <div className="actions">
            <button type="button" onClick={reset} disabled={loading}>
              Reset
            </button>
            <button type="submit" disabled={loading}>
              {loading ? "Predicting..." : "Predict Radiation"}
            </button>
          </div>
        </form>

        {error && <div className="alert error">{error}</div>}
        {prediction !== null && (
          <div className="alert success">
            <div>Predicted terrestrial radiation (units of your model):</div>
            <div style={{ fontSize: "1.1rem", fontWeight: 800 }}>{prediction.toFixed(6)}</div>
          </div>
        )}
      </main>
    </div>
  );
}
