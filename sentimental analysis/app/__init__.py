from flask import Flask
import warnings

def create_app():
    warnings.filterwarnings("ignore", category=UserWarning)
    
    app = Flask(__name__)
    
    with app.app_context():
        from . import routes
        
    return app
