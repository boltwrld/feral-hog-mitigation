"""Serve the website on this computer using only Python's standard library."""

import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import threading
import webbrowser


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8000)
    parser.add_argument("--no-browser", action="store_true")
    args = parser.parse_args()
    directory = Path(__file__).resolve().parent / "dist"
    if not (directory / "index.html").is_file():
        parser.error("Keep serve.py beside the dist folder after extracting the ZIP.")
    handler = partial(SimpleHTTPRequestHandler, directory=str(directory))
    try:
        server = ThreadingHTTPServer(("127.0.0.1", args.port), handler)
    except OSError:
        # Choose a free port if another program is already using the requested port.
        server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
    url = "http://127.0.0.1:{}/".format(server.server_port)
    print("Website running at " + url, flush=True)
    print("Only this computer can connect. Press Ctrl+C to stop.", flush=True)
    if not args.no_browser:
        timer = threading.Timer(0.5, webbrowser.open, args=(url,))
        timer.daemon = True
        timer.start()
    with server:
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            print("\nWebsite stopped.", flush=True)


if __name__ == "__main__":
    main()
