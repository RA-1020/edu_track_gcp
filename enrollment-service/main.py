from flask import Flask, request, jsonify
import mysql.connector
import os

app = Flask(__name__)

DB_HOST = os.getenv("DB_HOST")
DB_USER = os.getenv("DB_USER")
DB_PASS = os.getenv("DB_PASS")
DB_NAME = os.getenv("DB_NAME")

def get_db_connection():
    return mysql.connector.connect(
        host=DB_HOST,
        user=DB_USER,
        password=DB_PASS,
        database=DB_NAME
    )

@app.route("/enrollments", methods=["GET"])
def get_enrollments():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT * FROM enrollments")
    rows = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(rows)

@app.route("/enrollments", methods=["POST"])
def enroll_student():
    data = request.json
    student_id = data.get("student_id")
    course_id = data.get("course_id")

    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        "INSERT INTO enrollments (student_id, course_id) VALUES (%s, %s)",
        (student_id, course_id)
    )
    conn.commit()
    cursor.close()
    conn.close()
    return jsonify({"message": "Enrollment created"}), 201


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8080))
    app.run(host="0.0.0.0", port=port)

