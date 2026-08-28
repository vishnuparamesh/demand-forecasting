from app import create_app

app = create_app()

if __name__ == "__main__":
    print("\n  *  Text Analysis Studio running at http://127.0.0.1:5000\n")
    app.run(debug=True, port=5000)
