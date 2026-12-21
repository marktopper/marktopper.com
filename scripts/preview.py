"""Serve the static build locally with the site's permanent redirects."""
import io
import json
import re
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

routes = json.loads(Path("vercel.json").read_text())["routes"]
redirects = [(re.compile(rule["src"]), rule["headers"]["Location"])
             for rule in routes if rule.get("status") == 308]


class Preview(SimpleHTTPRequestHandler):
    def send_error(self, code, message=None, explain=None):
        page = Path(self.directory, '404.html')
        if code != 404 or not page.is_file():
            return super().send_error(code, message, explain)
        content = page.read_bytes()
        self.send_response(404)
        self.send_header('Content-Type', 'text/html; charset=utf-8')
        self.send_header('Content-Length', str(len(content)))
        self.end_headers()
        if self.command != 'HEAD':
            self.wfile.write(content)

    def send_head(self):
        url = urlsplit(self.path)
        if url.path == "/api/getpatched":
            self.send_response(200)
            data = Path("content/getpatched-stats.json").read_bytes()
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            return io.BytesIO(data)
        for pattern, location in redirects:
            match = pattern.fullmatch(url.path)
            if match:
                target = location.replace("$1", match[1]) if match.groups() else location
                if url.query:
                    target += "?" + url.query
                self.send_response(308)
                self.send_header("Location", target)
                self.send_header("Content-Length", "0")
                self.end_headers()
                return None
        return super().send_head()


if __name__ == "__main__":
    from functools import partial

    with ThreadingHTTPServer(("127.0.0.1", 4173), partial(Preview, directory="dist")) as server:
        server.serve_forever()
