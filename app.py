from turtle import setup

from flask import Flask, request, jsonify, render_template
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime
from deep_translator import GoogleTranslator
import random


    
app = Flask(__name__)
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///database.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db = SQLAlchemy(app)

@app.before_request
def detect_language():
    request.lang = request.args.get('lang', 'en')




# ================= CHEMICAL DATABASE =================
CHEMICAL_DB = {
    "monocrotophos": {
        "risk": "EXTREME", "color": "#d93025", "limit": 0.5, "unit": "ml/L",
        "effects": "High neurotoxicity. Harmful to bees and birds.",
        "alternatives": ["Neem Oil", "Spinosad", "Integrated Pest Management"],
        "avoid": True
    },
    "glyphosate": {
        "risk": "MODERATE", "color": "#f9ab00", "limit": 2.0, "unit": "ml/L",
        "effects": "Potential carcinogen. Causes soil microbial imbalance.",
        "alternatives": ["Manual Weeding", "Organic Mulching", "Vinegar-based sprays"],
        "avoid": False
    },
    "neem": {
        "risk": "SAFE", "color": "#1e8e3e", "limit": 5.0, "unit": "ml/L",
        "effects": "Organic and eco-friendly. Safe for beneficial insects.",
        "alternatives": ["None needed"],
        "avoid": False
    }
}


# ================= CROP & SEED DATABASE =================
CROP_MASTER_DATA = {
    "Kharif": {
        "South": [
            {
                "name": "Paddy (Rice)", "name_kn": "ಭತ್ತ (ಅಕ್ಕಿ)", "name_hi": "धान (चावल)",
                "soil": "Clayey Loam", "water": "High (Standing Water)", "depth": "3cm", "harvest": "120-150 Days",
                "desc": "Sow in nurseries first, then transplant to puddled fields after 25 days. Requires constant standing water.",
                "img": "https://images.unsplash.com/photo-1536633340147-78598d60efad?w=600"
            },
            {
                "name": "Ragi (Finger Millet)", "name_kn": "ರಾಗಿ", "name_hi": "रागी",
                "soil": "Red Sandy Loam", "water": "Moderate", "depth": "2.5cm", "harvest": "110-120 Days",
                "desc": "Transplant seedlings or direct sow. Extremely drought resistant and ideal for Karnataka soil.",
                "img": "https://images.unsplash.com/photo-1599343105315-9c8825f383e7?w=600"
            }
        ],
        "North": [
            {
                "name": "Maize (Corn)", "name_hi": "मक्का", "name_kn": "ಮೆಕ್ಕೆಜೋಳ",
                "soil": "Well-drained Alluvial", "water": "Moderate", "depth": "5cm", "harvest": "90-110 Days",
                "desc": "Sow seeds 5cm deep with 60cm row spacing. Avoid waterlogging at all costs.",
                "img": "https://images.unsplash.com/photo-1551730459-92db2a308d6a?w=600"
            }
        ]
        # Note: You can add 50+ more crops here following this same structure
    },
    "Rabi": {
        "North": [
            {
                "name": "Wheat", "name_hi": "गेहूँ", "name_kn": "ಗೋಧಿ",
                "soil": "Loamy Alluvial", "water": "Moderate (4-6 Irrigations)", "depth": "4cm", "harvest": "140 Days",
                "desc": "Requires cool weather for growth and bright sunshine for ripening. Use certified seeds only.",
                "img": "https://images.unsplash.com/photo-1501430654243-c93fcc69b30b?w=600"
            }
        ]
    }
}
class MarketCrop(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    farmer_id = db.Column(db.String(20))
    name = db.Column(db.String(100))
    location = db.Column(db.String(100))
    price_range = db.Column(db.String(50))
    qty = db.Column(db.Float)
    status = db.Column(db.String(20), default="Pending")





def auto_translate(text, lang):
    if lang == 'en':
        return text
    try:
        return GoogleTranslator(source='auto', target=lang).translate(text)
    except:
        return text


# ================= ROUTES =================

@app.route('/')
def dashboard():
    return render_template('dashboard.html')

@app.route('/login')
def login():
    return render_template('login.html')

@app.route('/register-page')
def register_page():
    return render_template('register.html')

@app.route('/community')
def community():
    return render_template('community.html') 


@app.route('/MARKET')
def MARAKET():
    return render_template('MARKET.html') 



@app.route('/analytics')
def analytics():
    return render_template('analytics.html') 

@app.route('/tools')
def tools():
    return render_template('tools.html')

@app.route('/weather')
def weather():
    return render_template('weather.html')

@app.route('/cow')
def cow():
    return render_template('cow.html')

@app.route('/subsidy')
def subsidy():
    return render_template('subsidy.html')

@app.route('/soil')
def soil():
    return render_template('soil.html')


@app.route('/aqi')
def aqi():
    return render_template('aqi.html')

@app.route('/startup')
def startup():
    return render_template('startup.html')


@app.route('/MARKET')
def MARKET():
    return render_template('MARKET.html')




@app.route('/bhoomilink')
def bhoomilink():
    return render_template('bhoomilink.html')



@app.route('/ratetree')
def ratetree():
    return render_template('ratetree.html')


@app.route('/seeds')
def seeds():
    return render_template('seeds.html')




# ... keep the rest of your app.py ...


@app.route('/api/analyze-chemical', methods=['POST'])
def analyze_chemical():
    data = request.json
    # Your AI logic here
    return jsonify({
        "name": "Chlorpyrifos 20% EC",
        "total_dosage": "2.5ml per Liter",
        "effects": "High toxicity to aquatic life.",
        "risk": "HIGH RISK",
        "color": "#d93025",
        "alternatives": ["Neem Oil", "Hand Picking"],
        "avoid": True
    })


import time
import random

@app.route('/predict-disease', methods=['POST'])
def predict():
    data = request.json
    if not data or 'image' not in data:
        return jsonify({"error": "No image detected"}), 400

    # Simulate AI processing time (makes the 'Scanning' look real)
    time.sleep(2) 

    # List of possible results for your demo
    results = [
        {"leaf": "Healthy", "status": "No Disease", "fix": "Continue current maintenance."},
        {"leaf": "Unhealthy", "status": " Disease", "fix": "Continue current maintenance."}
    ]
    
    # Pick one randomly
    selected = random.choice(results)

    return jsonify({
        "leaf_type": selected["leaf"],
        "disease": selected["status"],
        "remedy": selected["fix"]
    })

@app.route('/api/posts', methods=['GET', 'POST'])
def handle_posts():
    if request.method == 'POST':
        data = request.json
        new_post = Post(
            author=data.get('author', 'Farmer'),
            content=data.get('content'),
            category=data.get('category', 'General'),
            image_data=data.get('image'),
            location=data.get('location'),
            phone=data.get('phone')
        )
        db.session.add(new_post)
        db.session.commit()
        return jsonify({"success": True}), 201
    
    posts = Post.query.order_by(Post.timestamp.desc()).all()
    return jsonify([{
        "author": p.author, "content": p.content, "category": p.category,
        "image": p.image_data, "location": p.location, "phone": p.phone,
        "time": p.timestamp.strftime("%d %b, %H:%M")
    } for p in posts])


@app.after_request
def translate_response(response):
    lang = getattr(request, 'lang', 'en')

    if lang == 'en' or response.content_type != 'text/html; charset=utf-8':
        return response

    try:
        original_html = response.get_data(as_text=True)
        translated_html = auto_translate(original_html, lang)
        response.set_data(translated_html)
    except:
        pass

    return response

# ================= NEW API ROUTE (Required for Source 4) =================
@app.route('/api/get-seeds', methods=['POST'])
def get_seeds():
    data = request.json
    region = data.get('region')
    season = data.get('season')
    
    # We return the CROP_MASTER_DATA we defined earlier
    crops = CROP_MASTER_DATA.get(season, {}).get(region, [])
    return jsonify({"status": "success", "crops": crops})
# ================= START SERVER =================

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(debug=True)