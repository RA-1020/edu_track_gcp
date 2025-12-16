from flask import Flask, jsonify, request
import mysql.connector
import os

app = Flask(__name__)

def get_db_connection():
    return mysql.connector.connect(
        user=os.environ["DB_USER"],
        password=os.environ["DB_PASSWORD"],
        host=os.environ["DB_HOST"],
        database=os.environ["DB_NAME"]
    )

@app.route("/courses", methods=["GET"])
def get_courses():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT * FROM courses")
    rows = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(rows)

@app.route("/courses", methods=["POST"])
def add_course():
    data = request.get_json()
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        "INSERT INTO courses (title, description) VALUES (%s, %s)",
        (data["title"], data["description"])
    )
    conn.commit()
    cursor.close()
    conn.close()
    return jsonify({"message": "Course added"}), 201

@app.route("/")
def home():
    return "Course-service is running!"

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)
