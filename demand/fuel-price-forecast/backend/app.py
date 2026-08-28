from flask import Flask
from flask_cors import CORS

def create_app():
    app = Flask(__name__)
    CORS(app)

    from routes.dashboard  import bp as dash_bp
    from routes.forecast   import bp as fc_bp
    from routes.analytics  import bp as an_bp
    from routes.comparison import bp as cmp_bp
    from routes.reports    import bp as rep_bp

    app.register_blueprint(dash_bp)
    app.register_blueprint(fc_bp)
    app.register_blueprint(an_bp)
    app.register_blueprint(cmp_bp)
    app.register_blueprint(rep_bp)

    return app

if __name__ == "__main__":
    app = create_app()
    app.run(debug=True, port=5000)
