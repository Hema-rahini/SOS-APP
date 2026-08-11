import sqlite3
import datetime

def setup_database():
    """Initialize the SOS app database with sample data"""
    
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
    
    # Insert sample data
    sample_contacts = [
        ('1', 'user123', 'Emergency Services', '911', 'Emergency'),
        ('2', 'user123', 'John Doe', '+1234567890', 'Family'),
        ('3', 'user123', 'Jane Smith', '+0987654321', 'Friend')
    ]
    
    cursor.executemany('''
        INSERT OR REPLACE INTO contacts (id, user_id, name, phone, relationship, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
    ''', [(c[0], c[1], c[2], c[3], c[4], datetime.datetime.now().isoformat()) for c in sample_contacts])
    
    # Insert default settings
    cursor.execute('''
        INSERT OR REPLACE INTO settings 
        (user_id, sound_alerts, location_sharing, auto_call_911, vibration, emergency_message)
        VALUES (?, ?, ?, ?, ?, ?)
    ''', (
        'user123',
        1,  # sound_alerts
        1,  # location_sharing  
        0,  # auto_call_911
        1,  # vibration
        'This is an emergency! I need help immediately.'
    ))
    
    conn.commit()
    conn.close()
    
    print("✅ Database setup complete!")
    print("📊 Sample data inserted:")
    print("   - 3 emergency contacts")
    print("   - Default user settings")
    print("🚀 Ready to start the backend server!")

if __name__ == '__main__':
    setup_database()
