from fastapi import FastAPI
from fastapi.responses import JSONResponse

app = FastAPI()


@app.get("/cookies")
def test_cookies():
    response = JSONResponse(
        {
            "message": "Cookie security test endpoint"
        }
    )

    response.set_cookie(
        key="test_session",
        value="demo",
        secure=False,
        httponly=False,
        samesite=None
    )

    return response