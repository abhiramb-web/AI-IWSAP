from fastapi import FastAPI
from fastapi.responses import PlainTextResponse

app = FastAPI()


@app.get("/robots.txt")
def robots():
    return PlainTextResponse(
        """User-agent: *
Disallow: /admin/
Disallow: /private/
Allow: /public/
Sitemap: http://127.0.0.1:9003/sitemap.xml
"""
    )