from fastapi import FastAPI
from fastapi.responses import JSONResponse

app = FastAPI()


@app.options("/methods")
def test_methods():
    response = JSONResponse(
        {
            "message": "HTTP method security test endpoint"
        }
    )

    response.headers["Allow"] = (
        "GET, POST, PUT, DELETE, OPTIONS"
    )

    return response


@app.get("/methods")
def get_methods():
    return {
        "message": "GET method is allowed"
    }


@app.post("/methods")
def post_methods():
    return {
        "message": "POST method is allowed"
    }