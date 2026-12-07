from flask import Flask, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

@app.route('/')
def home():
    return jsonify({
        'message': 'Placeholder service only. AI generation is provided by the Node.js Gemini integration.',
        'generationImplemented': False,
    })

@app.route('/generate', methods=['POST'])
def generate():
    return jsonify({
        'error': 'Generation is not implemented in this placeholder service. Use the Gemini-backed Node.js API.',
    }), 501

if __name__ == '__main__':
    app.run(port=5001, debug=False)