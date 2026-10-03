from fastapi import FastAPI
from fastapi.responses import Response

app = FastAPI()


@app.get("/sitemap.xml")
def sitemap():
    xml_content = """<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
    <url>
        <loc>http://127.0.0.1:9004/</loc>
    </url>
    <url>
        <loc>http://127.0.0.1:9004/about</loc>
    </url>
    <url>
        <loc>http://127.0.0.1:9004/login</loc>
    </url>
    <url>
        <loc>http://127.0.0.1:9004/products</loc>
    </url>
</urlset>
"""

    return Response(
        content=xml_content,
        media_type="application/xml"
    )