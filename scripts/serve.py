"""Serve the public files under the same prefix as GitHub Pages."""
import argparse
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
PREFIX = "/laboratorio-storia-geografia/"


class PublicFiles(SimpleHTTPRequestHandler):
    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".webmanifest": "application/manifest+json",
    }

    def send_head(self):
        path = urlsplit(self.path).path
        if path in {"/", PREFIX.removesuffix("/")}:
            self.send_response(302)
            self.send_header("Location", PREFIX)
            self.end_headers()
            return None
        return super().send_head()

    def translate_path(self, path):
        path = unquote(urlsplit(path).path)
        missing = str(ROOT / ".public-file-not-found")
        if not path.startswith(PREFIX):
            return missing
        relative = Path(path[len(PREFIX):] or "index.html")
        if any(part.startswith(".") for part in relative.parts):
            return missing
        if relative.parts[0] != "assets" and (len(relative.parts) > 1 or relative.suffix not in {
            ".html", ".js", ".webmanifest", ".webp", ".txt"
        }):
            return missing
        target = (ROOT / relative).resolve()
        return str(target) if target.is_relative_to(ROOT) and target.is_file() else missing


def make_server(host="127.0.0.1", port=3000):
    return ThreadingHTTPServer((host, port), PublicFiles)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=3000)
    args = parser.parse_args()
    with make_server(args.host, args.port) as server:
        server.serve_forever()
