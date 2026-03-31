import os
import uuid
from flask import Flask, request, jsonify, render_template

from gtts import gTTS

app = Flask(__name__)

# Ensure the audio directory exists
AUDIO_DIR = os.path.join(app.root_path, 'static', 'audio')
os.makedirs(AUDIO_DIR, exist_ok=True)

# Map UI language codes to gTTS language codes
LANGUAGES = {
    'English': 'en',
    'Tamil': 'ta',
    'Hindi': 'hi',
    'Spanish': 'es',
    'French': 'fr'
}

@app.route('/')
def index():
    return render_template('index.html', languages=LANGUAGES.keys())

@app.route('/api/convert', methods=['POST'])
def convert_text_to_speech():
    data = request.json
    
    if not data or 'text' not in data or not data['text'].strip():
        return jsonify({'error': 'Text is required'}), 400
        
    text = data['text'].strip()
    language = data.get('language', 'English')
    
    if language not in LANGUAGES:
        return jsonify({'error': 'Invalid language selected'}), 400
        
    lang_code = LANGUAGES[language]
    
    try:
        # Generate a unique filename
        filename = f"{uuid.uuid4().hex}.mp3"
        filepath = os.path.join(AUDIO_DIR, filename)
        
        # Generate speech
        tts = gTTS(text=text, lang=lang_code, slow=False)
        tts.save(filepath)
        
        # Return the URL to the generated audio
        audio_url = f"/static/audio/{filename}"
        
        return jsonify({
            'success': True, 
            'audio_url': audio_url,
            'filename': filename
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)
