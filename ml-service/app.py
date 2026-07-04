from flask import Flask, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

@app.route('/')
def home():
    return jsonify({'message': 'ITS ML Service is running!'})

@app.route('/generate', methods=['POST'])
def generate():
    return jsonify({
        'explanation': 'This is where AI explanations will be generated.',
        'status': 'ML Service is ready!'
    })

if __name__ == '__main__':
    app.run(port=5001, debug=True)