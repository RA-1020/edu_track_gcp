from flask import Flask, request, jsonify
import mysql.connector, os

app = Flask(__name__)

def get_db_connection():
    return mysql.connector.connect(
        user=os.environ['DB_USER'],
        password=os.environ['DB_PASSWORD'],
        host=os.environ.get('DB_HOST', '127.0.0.1'),
        database=os.environ['DB_NAME']
    )

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        "CREATE TABLE IF NOT EXISTS students ("
        "id INT AUTO_INCREMENT PRIMARY KEY, "
        "name VARCHAR(100), "
        "email VARCHAR(100))"
    )
    conn.commit()
    cursor.close()
    conn.close()

init_db()

@app.route('/students', methods=['GET'])
def list_students():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT id, name, email FROM students")
    students = cursor.fetchall()
    cursor.close()
    conn.close()
    return jsonify(students), 200

@app.route('/students', methods=['POST'])
def create_student():
    data = request.get_json() or {}
    name = data.get('name')
    email = data.get('email')

    if not name or not email:
        return jsonify(error="Missing name or email"), 400

    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        "INSERT INTO students (name, email) VALUES (%s, %s)",
        (name, email)
    )
    conn.commit()
    student_id = cursor.lastrowid
    cursor.close()
    conn.close()

    return jsonify(id=student_id, name=name, email=email), 201

@app.route('/health', methods=['GET'])
def health():
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT 1")
        cursor.close()
        conn.close()
        return jsonify(status="OK"), 200
    except:
        return jsonify(status="ERROR"), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)
