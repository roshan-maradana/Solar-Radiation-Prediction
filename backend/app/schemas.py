from pydantic import BaseModel


class Features(BaseModel):
    temperature_2m: float
    relative_humidity_2m: float
    precipitation_probability: float
    rain: float
    pressure_msl: float
    surface_pressure: float
    wind_speed_80m: float
    soil_temperature_6cm: float
    soil_moisture_1_to_3cm: float
    cloud_cover: float
    showers: float
    precipitation: float
    temperature_80m: float
    wind_direction_80m: float
    uv_index: float
    Fpar_500m: float
    LaiStdDev_500m: float
    Lai_500m: float
