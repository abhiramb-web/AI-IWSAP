from fastapi import FastAPI

from routes.scans import router as scans_router


app = FastAPI(
    title="AI-IWSAP Backend",
    description="AI-powered Intelligent Web Security Assessment Platform",
    version="1.0.0"
)


@app.get("/api/health")
def health_check():
    return {
        "status": "ok",
        "service": "AI-IWSAP Backend"
    }


app.include_router(scans_router)