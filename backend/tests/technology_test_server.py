from fastapi import FastAPI
from fastapi.responses import HTMLResponse

app = FastAPI()


@app.get("/technology")
def technology_test():
    response = HTMLResponse(
        """
        <!DOCTYPE html>
        <html>
        <head>
            <meta name="generator" content="TestCMS 1.0">
            <title>Technology Test</title>
        </head>
        <body>
            Technology detection test
        </body>
        </html>
        """
    )

    response.headers["Server"] = "TestServer/1.0"
    response.headers["X-Powered-By"] = "TestFramework/2.0"

    return response