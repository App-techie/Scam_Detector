from flask import Flask, request, jsonify, send_from_directory
from scam_checker import analyze_message  # adjust to your actual function name

app = Flask(__name__, static_folder=".")

@app.route("/")
def home():
    return send_from_directory(".", "index.html")

@app.route("/api/analyze", methods=["POST"])
def api_analyze():
    data = request.get_json(silent=True) or {}
    message = data.get("message", "")
    result = analyze_message(message)
    return jsonify(result)

if __name__ == "__main__":
    app.run(debug=True, port=5000)