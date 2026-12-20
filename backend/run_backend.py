import uvicorn

if __name__ == "__main__":
    print("================================================================")
    print("Starting NagarNetra ICCC Cloud Backend (SIH26124 - BEL)")
    print("API Documentation available at: http://localhost:8000/docs")
    print("Live Telemetry WebSocket at: ws://localhost:8000/ws/telemetry")
    print("================================================================")
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
