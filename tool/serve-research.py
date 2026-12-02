"""Serve the local research workbench and save its shared snapshot."""
from hashlib import sha256
from http.server import SimpleHTTPRequestHandler, HTTPServer
import json
from pathlib import Path
import tempfile

ROOT = Path(__file__).resolve().parent
SNAPSHOT = ROOT / 'research-current.json'
HOST = '127.0.0.1'
PORT = 8773
ENDPOINT = '/api/research'


class Workbench(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def snapshot(self):
        body = SNAPSHOT.read_bytes() if SNAPSHOT.exists() else b'null'
        return body, '"' + sha256(body).hexdigest() + '"'

    def reply(self, body, revision):
        self.send_response(200)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Cache-Control', 'no-store')
        self.send_header('ETag', revision)
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.headers.get('Host') != f'{HOST}:{PORT}':
            self.send_error(403)
            return
        if self.path == ENDPOINT:
            self.reply(*self.snapshot())
        else:
            super().do_GET()

    def do_PUT(self):
        if self.path != ENDPOINT:
            self.send_error(404)
            return
        if (self.headers.get('Host') != f'{HOST}:{PORT}' or
                self.headers.get('Origin') != f'http://{HOST}:{PORT}' or
                self.headers.get_content_type() != 'application/json'):
            self.send_error(403)
            return
        if self.headers.get('If-Match') != self.snapshot()[1]:
            self.send_error(412)
            return
        size = self.headers.get('Content-Length', '')
        if not size.isdecimal() or not 0 < int(size) <= 128_000_000:
            self.send_error(413)
            return
        try:
            data = json.loads(self.rfile.read(int(size)))
            if (not isinstance(data, dict) or data.get('version') != 1 or
                    not isinstance(data.get('segments'), list) or
                    not isinstance(data.get('notes'), str)):
                raise ValueError
        except (ValueError, UnicodeError):
            self.send_error(400)
            return

        temporary = None
        try:
            with tempfile.NamedTemporaryFile(mode='w', encoding='utf-8', dir=ROOT, delete=False) as stream:
                temporary = Path(stream.name)
                json.dump(data, stream, ensure_ascii=False, indent=2)
                stream.write('\n')
            temporary.replace(SNAPSHOT)
            self.reply(*self.snapshot())
        except OSError:
            self.send_error(500)
        finally:
            if temporary is not None:
                temporary.unlink(missing_ok=True)


if __name__ == '__main__':
    print(f'http://{HOST}:{PORT}/#tab-sections', flush=True)
    with HTTPServer((HOST, PORT), Workbench) as server:
        server.serve_forever()
