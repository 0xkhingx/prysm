from flask import Flask, request, jsonify
from flask_cors import CORS
import os

from client import client
from parser import parse_text, parse_pdf, parse_image
from analyzer import analyse_gaps, generate_diagnostic, evaluate_diagnostic, generate_quiz, generate_flashcards, generate_freewrite, grade_freewrite
from tutor import get_tutor_response

app = Flask(__name__)
CORS(app)


def api_error(e):
    return jsonify({"status": "error", "message": str(e)}), 500


@app.route('/api/parse', methods=['POST'])
def parse():
    try:
        if request.is_json:
            data = request.get_json()
            text = parse_text(data.get("text", ""))
            return jsonify({"status": "ok", "text": text})
        
        file = request.files.get("file")
        if not file:
            return jsonify({"status": "error", "message": "No input provided"}), 400

        filename = file.filename.lower()

        if filename.endswith(".pdf"):
            text = parse_pdf(file)
        elif filename.endswith((".jpg", ".jpeg", ".png")):
            text = parse_image(file)
        else:
            return jsonify({"status": "error", "message": "Unsupported file type"}), 400

        return jsonify({"status": "ok", "text": text})
    except Exception as e:
        return api_error(e)


@app.route('/api/analyse', methods=['POST'])
def analyse():
    try:
        data = request.get_json()
        questions_text = data.get("text", "")
        if not questions_text:
            return jsonify({"status": "error", "message": "No questions provided"}), 400
        gaps = analyse_gaps(questions_text)
        return jsonify({"status": "ok", "gaps": gaps})
    except Exception as e:
        return api_error(e)


@app.route('/api/chat', methods=['POST'])
def chat():
    try:
        data = request.get_json()
        topic = data.get("topic", "")
        description = data.get("description", "")
        history = data.get("history", [])
        message = data.get("message", "")
        if not topic or not message:
            return jsonify({"status": "error", "message": "Missing topic or message"}), 400
        response = get_tutor_response(topic, description, history, message)
        return jsonify({"status": "ok", "response": response})
    except Exception as e:
        return api_error(e)


@app.route('/api/diagnostic', methods=['POST'])
def diagnostic():
    try:
        data = request.get_json()
        summary = data.get("summary", "")
        topic = data.get("topic", "")
        questions = generate_diagnostic(summary, topic)
        return jsonify({"status": "ok", "questions": questions})
    except Exception as e:
        return api_error(e)


@app.route('/api/evaluate', methods=['POST'])
def evaluate():
    try:
        data = request.get_json()
        questions = data.get("questions", [])
        answers = data.get("answers", [])
        result = evaluate_diagnostic(questions, answers)
        return jsonify({"status": "ok", "result": result})
    except Exception as e:
        return api_error(e)


@app.route('/api/quiz', methods=['POST'])
def quiz():
    try:
        data = request.get_json()
        topic = data.get("topic", "")
        level = data.get("level", "Moderate")
        extracted_text = data.get("extractedText", "")
        questions = generate_quiz(topic, level, extracted_text)
        return jsonify({"status": "ok", "questions": questions})
    except Exception as e:
        return api_error(e)


@app.route('/api/quiz/flashcards', methods=['POST'])
def quiz_flashcards():
    try:
        data = request.get_json()
        topic = data.get("topic", "")
        level = data.get("level", "Moderate")
        extracted_text = data.get("extractedText", "")
        cards = generate_flashcards(topic, level, extracted_text)
        return jsonify({"status": "ok", "cards": cards})
    except Exception as e:
        return api_error(e)


@app.route('/api/quiz/freewrite', methods=['POST'])
def quiz_freewrite():
    try:
        data = request.get_json()
        topic = data.get("topic", "")
        level = data.get("level", "Moderate")
        extracted_text = data.get("extractedText", "")
        questions = generate_freewrite(topic, level, extracted_text)
        return jsonify({"status": "ok", "questions": questions})
    except Exception as e:
        return api_error(e)


@app.route('/api/grade', methods=['POST'])
def grade():
    try:
        data = request.get_json()
        topic = data.get("topic", "")
        question = data.get("question", "")
        answer = data.get("answer", "")
        result = grade_freewrite(topic, question, answer)
        return jsonify({"status": "ok", "result": result})
    except Exception as e:
        return api_error(e)


@app.route('/api/summarise', methods=['POST'])
def summarise():
    try:
        data = request.get_json()
        text = data.get("text", "")
        if not text:
            return jsonify({"status": "error", "message": "No text provided"}), 400

        response = client.chat.completions.create(
            model="deepseek-ai/DeepSeek-V4-Pro",
            messages=[
                {
                    "role": "system",
                    "content": """You are an academic note-taking assistant. Summarise the provided study material into clean, structured notes.

Format your response exactly like this:
- Start with a one paragraph overview
- Then a section called Key Concepts with 4-6 bullet points
- Then a section called Important Details with 3-5 bullet points
- Then a section called Remember with 2-3 bullet points of things students commonly get wrong

Keep everything concise and student-friendly. Use plain text, no markdown symbols."""
                },
                {
                    "role": "user",
                    "content": f"Summarise this study material into clean notes:\n\n{text}"
                }
            ]
        )

        summary = response.choices[0].message.content.strip()
        return jsonify({"status": "ok", "summary": summary})
    except Exception as e:
        return api_error(e)

if __name__ == '__main__':
    app.run(debug=os.getenv("FLASK_DEBUG", "0") == "1")