from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Existing routers
from routes.ai_diagnosis import router as ai_diagnosis_router
from routes.scans import router as scans_router
from routes.auth import router as auth_router
from routes.admin import router as admin_router
# New AI Security Assistant router
from routes.ai_chat import router as ai_chat_router
from routes.contact import router as contact_router

app = FastAPI(
    title="AI-IWSAP Backend",
    description="AI-powered Intelligent Web Security Assessment Platform",
    version="1.0.0",
)


# -----------------------------------------
# CORS CONFIGURATION
# -----------------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=[],
    allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1):\d+$",
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)


# -----------------------------------------
# HEALTH CHECK
# -----------------------------------------

@app.get("/api/health")
def health_check():
    return {
        "status": "ok",
        "service": "AI-IWSAP Backend",
    }


# -----------------------------------------
# REGISTER API ROUTERS
# -----------------------------------------

app.include_router(scans_router)

app.include_router(admin_router)

app.include_router(ai_diagnosis_router)

app.include_router(ai_chat_router)

app.include_router(contact_router)

app.include_router(
    auth_router,
    prefix="/api/auth",
    tags=["Authentication"],
)