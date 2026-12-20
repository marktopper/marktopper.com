"""Serve the static build locally with the site's permanent redirects."""
import json
import re
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

routes = json.loads(Path("vercel.json").read_text())["routes"]
redirects = [(re.compile(rule["src"]), rule["headers"]["Location"])
             for rule in routes if rule.get("status") == 308]


class Preview(SimpleHTTPRequestHandler):
    def send_head(self):
        url = urlsplit(self.path)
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
