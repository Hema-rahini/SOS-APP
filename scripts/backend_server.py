from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3
import json
import datetime
import uuid
import smtplib
from email.mime.text import MIMEText
import requests

app = Flask(__name__)
CORS(app)

# Initialize SQLite database
def init_db():
    conn = sqlite3.connect('sos_app.db')
    cursor = conn.cursor()
    
    # Create tables
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS alerts (
            id TEXT PRIMARY KEY,
            user_id TEXT,
            timestamp TEXT,
            location_lat REAL,
            location_lng REAL,
            type TEXT,
            status TEXT DEFAULT 'active',
            created_at TEXT
        )
    ''')
    
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS contacts (
            id TEXT PRIMARY KEY,
            user_id TEXT,
            name TEXT,
            phone TEXT,
            relationship TEXT,
            created_at TEXT
        )
    ''')
    
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS settings (
            user_id TEXT PRIMARY KEY,
            sound_alerts BOOLEAN DEFAULT 1,
            location_sharing BOOLEAN DEFAULT 1,
            auto_call_911 BOOLEAN DEFAULT 0,
            vibration BOOLEAN DEFAULT 1,
            emergency_message TEXT
        )
    ''')
    
    conn.commit()
    conn.close()

# Initialize database on startup
init_db()

@app.route('/api/sos-alert', methods=['POST'])
def handle_sos_alert():
    try:
        data = request.json
        alert_id = str(uuid.uuid4())
        
        # Store alert in database
        conn = sqlite3.connect('sos_app.db')
        cursor = conn.cursor()
        
        cursor.execute('''
            INSERT INTO alerts (id, user_id, timestamp, location_lat, location_lng, type, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ''', (
            alert_id,
            data.get('user_id', 'anonymous'),
            data.get('timestamp'),
            data.get('location', {}).get('lat'),
            data.get('location', {}).get('lng'),
            data.get('type', 'emergency'),
            datetime.datetime.now().isoformat()
        ))
        
        conn.commit()
        conn.close()
        
        # Send notifications to emergency contacts
        send_emergency_notifications(data.get('user_id', 'anonymous'), data)
        
        # Play emergency sound (simulate)
        play_emergency_sound()
        
        return jsonify({
            'success': True,
            'alert_id': alert_id,
            'message': 'SOS alert processed successfully'
        })
        
    except Exception as e:
        print(f"Error processing SOS alert: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/contacts', methods=['GET', 'POST'])
def handle_contacts():
    if request.method == 'GET':
        try:
            conn = sqlite3.connect('sos_app.db')
            cursor = conn.cursor()
            cursor.execute('SELECT * FROM contacts')
            contacts = cursor.fetchall()
            conn.close()
            
            return jsonify({
                'contacts': [
                    {
                        'id': contact[0],
                        'name': contact[2],
                        'phone': contact[3],
                        'relationship': contact[4]
                    } for contact in contacts
                ]
            })
        except Exception as e:
            return jsonify({'error': str(e)}), 500
    
    elif request.method == 'POST':
        try:
            data = request.json
            contact_id = str(uuid.uuid4())
            
            conn = sqlite3.connect('sos_app.db')
            cursor = conn.cursor()
            
            cursor.execute('''
                INSERT INTO contacts (id, user_id, name, phone, relationship, created_at)
                VALUES (?, ?, ?, ?, ?, ?)
            ''', (
                contact_id,
                'user123',  # In real app, get from auth
                data.get('name'),
                data.get('phone'),
                data.get('relationship'),
                datetime.datetime.now().isoformat()
            ))
            
            conn.commit()
            conn.close()
            
            return jsonify({
                'success': True,
                'contact_id': contact_id
            })
            
        except Exception as e:
            return jsonify({'error': str(e)}), 500

@app.route('/api/alert-history', methods=['GET'])
def get_alert_history():
    try:
        conn = sqlite3.connect('sos_app.db')
        cursor = conn.cursor()
        cursor.execute('SELECT * FROM alerts ORDER BY created_at DESC LIMIT 50')
        alerts = cursor.fetchall()
        conn.close()
        
        return jsonify({
            'alerts': [
                {
                    'id': alert[0],
                    'timestamp': alert[2],
                    'type': alert[5],
                    'status': alert[6],
                    'location': {
                        'lat': alert[3],
                        'lng': alert[4]
                    } if alert[3] and alert[4] else None
                } for alert in alerts
            ]
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/settings', methods=['GET', 'POST'])
def handle_settings():
    if request.method == 'GET':
        try:
            conn = sqlite3.connect('sos_app.db')
            cursor = conn.cursor()
            cursor.execute('SELECT * FROM settings WHERE user_id = ?', ('user123',))
            settings = cursor.fetchone()
            conn.close()
            
            if settings:
                return jsonify({
                    'sound_alerts': bool(settings[1]),
                    'location_sharing': bool(settings[2]),
                    'auto_call_911': bool(settings[3]),
                    'vibration': bool(settings[4]),
                    'emergency_message': settings[5]
                })
            else:
                return jsonify({
                    'sound_alerts': True,
                    'location_sharing': True,
                    'auto_call_911': False,
                    'vibration': True,
                    'emergency_message': 'This is an emergency! I need help immediately.'
                })
                
        except Exception as e:
            return jsonify({'error': str(e)}), 500
    
    elif request.method == 'POST':
        try:
            data = request.json
            
            conn = sqlite3.connect('sos_app.db')
            cursor = conn.cursor()
            
            cursor.execute('''
                INSERT OR REPLACE INTO settings 
                (user_id, sound_alerts, location_sharing, auto_call_911, vibration, emergency_message)
                VALUES (?, ?, ?, ?, ?, ?)
            ''', (
                'user123',
                data.get('soundAlerts', True),
                data.get('locationSharing', True),
                data.get('autoCall911', False),
                data.get('vibration', True),
                data.get('emergencyMessage', 'This is an emergency! I need help immediately.')
            ))
            
            conn.commit()
            conn.close()
            
            return jsonify({'success': True})
            
        except Exception as e:
            return jsonify({'error': str(e)}), 500

def send_emergency_notifications(user_id, alert_data):
    """Send emergency notifications to contacts"""
    try:
        conn = sqlite3.connect('sos_app.db')
        cursor = conn.cursor()
        cursor.execute('SELECT phone FROM contacts WHERE user_id = ?', (user_id,))
        contacts = cursor.fetchall()
        conn.close()
        
        location_text = ""
        if alert_data.get('location'):
            lat = alert_data['location'].get('lat')
            lng = alert_data['location'].get('lng')
            location_text = f"Location: https://maps.google.com/?q={lat},{lng}"
        
        message = f"🚨 EMERGENCY ALERT 🚨\n\nThis is an emergency! I need help immediately.\n\n{location_text}\n\nTime: {alert_data.get('timestamp')}"
        
        # In a real app, you would integrate with SMS/email services
        print(f"Sending emergency notifications to {len(contacts)} contacts")
        print(f"Message: {message}")
        
        # Simulate sending notifications
        for contact in contacts:
            print(f"Notification sent to: {contact[0]}")
            
    except Exception as e:
        print(f"Error sending notifications: {e}")

def play_emergency_sound():
    """Play emergency sound alert"""
    try:
        # In a real app, you would trigger sound playback
        print("🔊 Playing emergency sound alert")
        
        # You could integrate with system sound APIs or
        # send push notifications with sound
        
    except Exception as e:
        print(f"Error playing emergency sound: {e}")

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'healthy', 'timestamp': datetime.datetime.now().isoformat()})

if __name__ == '__main__':
    print("🚨 SOS Alert Backend Server Starting...")
    print("📱 Mobile app can connect to: http://localhost:8000")
    print("🔧 API endpoints available:")
    print("   - POST /api/sos-alert")
    print("   - GET/POST /api/contacts") 
    print("   - GET /api/alert-history")
    print("   - GET/POST /api/settings")
    print("   - GET /health")
    
    app.run(host='0.0.0.0', port=8000, debug=True)
