#!/usr/bin/env python3
"""Offline local HTTP server for Behind the Frame: Azur Promilia."""
import http.server
import mimetypes
import os
import socket
import sys
import threading
import webbrowser
from pathlib import Path

ROOT = Path(__file__).resolve().parent
os.chdir(ROOT)

mimetypes.add_type("application/wasm", ".wasm")
mimetypes.add_type("text/javascript", ".js")
mimetypes.add_type("application/json", ".json")
mimetypes.add_type("image/webp", ".webp")
mimetypes.add_type("image/svg+xml", ".svg")
mimetypes.add_type("font/woff2", ".woff2")
mimetypes.add_type("font/woff", ".woff")
mimetypes.add_type("font/ttf", ".ttf")
mimetypes.add_type("application/octet-stream", ".txb")
mimetypes.add_type("application/octet-stream", ".txd")
mimetypes.add_type("application/octet-stream", ".tex")


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".wasm": "application/wasm",
        ".js": "text/javascript; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".html": "text/html; charset=utf-8",
        ".json": "application/json; charset=utf-8",
        ".svg": "image/svg+xml",
        ".webp": "image/webp",
        ".txb": "application/octet-stream",
        ".txd": "application/octet-stream",
        ".tex": "application/octet-stream",
    }

    def end_headers(self):
        clean = self.path.split("?", 1)[0].split("#", 1)[0].lower()
        if clean.endswith((".html", ".css", ".js", ".json", ".svg", ".webp")) or clean in ("/", "/zh", "/zh/"):
            self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def do_GET(self):
        clean = self.path.split("?", 1)[0].split("#", 1)[0]
        if clean in ("/", "/zh", "/zh/"):
            self.path = "/zh.html" + self.path[len(clean) :]
        return super().do_GET()


def find_free_port(start: int = 8766) -> int:
    for port in range(start, start + 100):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            if s.connect_ex(("127.0.0.1", port)) != 0:
                return port
    return 0


def main() -> None:
    port = int(sys.argv[1]) if len(sys.argv) > 1 else find_free_port(8766)
    server = http.server.ThreadingHTTPServer(("127.0.0.1", port), QuietHandler)
    actual_port = server.server_address[1]
    url = f"http://127.0.0.1:{actual_port}/zh.html"
    print("=" * 64)
    print("  Behind the Frame : Azur Promilia | 蓝色星原 PC 渲染分析")
    print(f"  本地预览地址: {url}")
    print("  按 Ctrl+C 关闭本地预览服务 / Press Ctrl+C to stop")
    print("=" * 64)
    if "--no-open" not in sys.argv:
        threading.Timer(0.4, lambda: webbrowser.open(url)).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n已停止本地服务。")


if __name__ == "__main__":
    main()
