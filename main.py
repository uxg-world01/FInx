# main.py
import threading
from kivy.app import App
from kivy.uix.boxlayout import BoxLayout
from kivy.uix.label import Label
from kivy.uix.button import Button
from kivy.clock import Clock
from flask import Flask

# --- Your existing Flask app (import from your module) ---
flask_app = Flask(__name__)

@flask_app.route("/health")
def health():
    return "ok"

def run_flask():
    # bind to loopback only — NOT 0.0.0.0 (Android security)
    flask_app.run(host="127.0.0.1", port=5000, debug=False, use_reloader=False)

class FinxRoot(BoxLayout):
    def __init__(self, **kw):
        super().__init__(orientation="vertical", **kw)
        self.add_widget(Label(text="Finx running", font_size="24sp"))
        btn = Button(text="Ping Flask")
        btn.bind(on_release=self.ping)
        self.add_widget(btn)
        self.status = Label(text="")
        self.add_widget(self.status)

    def ping(self, *_):
        try:
            import requests
            r = requests.get("http://127.0.0.1:5000/health", timeout=3)
            self.status.text = f"Flask: {r.text}"
        except Exception as e:
            self.status.text = f"Error: {e}"

class FinxApp(App):
    def build(self):
        threading.Thread(target=run_flask, daemon=True).start()
        return FinxRoot()

if __name__ == "__main__":
    FinxApp().run()