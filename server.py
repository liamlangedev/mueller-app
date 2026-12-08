import http.server, json, os
from email.parser import BytesParser
from email.policy import default
LABELS = ["cardboard", "glass", "metal", "paper", "plastic", "trash"]
class H(http.server.SimpleHTTPRequestHandler):
    def do_POST(self):
        n = int(self.headers["Content-Length"])
        raw = b"Content-Type: " + self.headers["Content-Type"].encode() + b"\r\n\r\n" + self.rfile.read(n)
        os.makedirs("models/a", exist_ok=True)
        for part in BytesParser(policy=default).parsebytes(raw).iter_parts():
            name = part.get_filename() or part.get_param("name", header="content-disposition")
            open("models/a/" + os.path.basename(name), "wb").write(part.get_payload(decode=True))
        json.dump({"tfjsVersion": "1.3.1", "tmVersion": "2.4.0", "packageVersion": "0.8.4", "packageName": "@teachablemachine/image", "modelName": "mueller-a", "timeStamp": "", "labels": LABELS, "userMetadata": {}, "grayscale": False, "imageSize": 224}, open("models/a/metadata.json", "w"))
        self.send_response(200); self.end_headers(); self.wfile.write(b"ok")
if __name__ == "__main__":
    PORT = int(os.environ.get("PORT", 8081)); print(f"http://localhost:{PORT}"); http.server.ThreadingHTTPServer(("127.0.0.1", PORT), H).serve_forever()
