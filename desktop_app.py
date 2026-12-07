import os
import sys
import threading
import webview
from app import app

# Fix for PyInstaller: Tell Flask where to find templates and static files when bundled
if getattr(sys, 'frozen', False):
    template_folder = os.path.join(sys._MEIPASS, 'templates')
    static_folder = os.path.join(sys._MEIPASS, 'static')
    app.template_folder = template_folder
    app.static_folder = static_folder

def run_flask():
    # Disable reloader to prevent PyInstaller from crashing
    app.run(host='127.0.0.1', port=5000, debug=False, use_reloader=False)

if __name__ == '__main__':
    # Start Flask in a background thread
    t = threading.Thread(target=run_flask)
    t.daemon = True
    t.start()
    
    # Open native window
    webview.create_window('Market Levels', 'http://127.0.0.1:5000', width=1200, height=800)
    webview.start()