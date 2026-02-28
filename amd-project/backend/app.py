from flask import Flask, request, jsonify
from flask_cors import CORS
import json
import os

app = Flask(__name__)
CORS(app)

# Load mock scheme data
DATA_PATH = os.path.join(os.path.dirname(__file__), '..', 'data', 'schemes.json')
with open(DATA_PATH, 'r', encoding='utf-8') as f:
    schemes_data = json.load(f)

@app.route('/api/schemes', methods=['GET'])
def get_schemes():
    return jsonify(schemes_data)

@app.route('/api/chat', methods=['POST'])
def chat():
    """
    Mock AI logic for demo purposes.
    Matches keywords in English or Tamil to return a relevant scheme.
    """
    data = request.json
    message = data.get('message', '').lower()
    language = data.get('language', 'en') # 'en' or 'ta'

    # Simple keyword-based mock routing
    response_data = {
        "reply": "",
        "scheme": None
    }

    if language == 'ta':
        if "விவசாயி" in message or "விவசாயம்" in message or "பணம்" in message:
            response_data["reply"] = "விவசாயிகளுக்கான சிறந்த திட்டம் பிஎம் கிசான் திட்டம். இதோ விவரங்கள்:"
            response_data["scheme"] = get_scheme_by_id('agri_001')
        elif "கல்வி" in message or "பள்ளி" in message or "மாணவி" in message:
            response_data["reply"] = "மாணவிகளுக்கான சிறந்த திட்டம் புதுமைப் பெண் திட்டம். இதோ விவரங்கள்:"
            response_data["scheme"] = get_scheme_by_id('edu_001')
        else:
             response_data["reply"] = "மன்னிக்கவும், எனக்கு புரியவில்லை. நீங்கள் விவசாயம் அல்லது கல்வி தொடர்பான திட்டங்களை கேட்கலாம்."
    else:
        if "farmer" in message or "agriculture" in message or "money" in message:
            response_data["reply"] = "A great scheme for farmers is the PM Kisan scheme. Here are the details:"
            response_data["scheme"] = get_scheme_by_id('agri_001')
        elif "education" in message or "school" in message or "girl" in message or "student" in message:
            response_data["reply"] = "A great scheme for female students is the Pudhumai Penn Scheme. Here are the details:"
            response_data["scheme"] = get_scheme_by_id('edu_001')
        else:
            response_data["reply"] = "I'm sorry, I didn't understand that. You can ask about schemes related to farming or education."

    return jsonify(response_data)

def get_scheme_by_id(scheme_id):
    for scheme in schemes_data:
        if scheme['id'] == scheme_id:
            return scheme
    return None

if __name__ == '__main__':
    app.run(debug=True, port=5000)
