import json

from client import client


def analyse_gaps(questions_text: str) -> list:
    response = client.chat.completions.create(
        model="deepseek-ai/DeepSeek-V4-Pro",
        messages=[
            {
                "role": "system",
                "content": """You are an educational diagnostic tool. Given a list of exam questions, identify the STEM topics being tested.

For each topic found, assess the likely difficulty for a student based on the complexity of the questions.

Return ONLY a JSON array, no explanation, no markdown, no backticks. Format exactly like this:
[
  {
    "topic": "Topic Name",
    "level": "Weak",
    "description": "One sentence describing what the student likely struggles with in this topic.",
    "route": "tutor"
  }
]

Level must be exactly one of: Weak, Moderate, Strong.
Route must be exactly one of: tutor, quiz.
Always set route to "tutor" for Weak topics, "quiz" for Strong topics, "tutor" for Moderate topics. This is just a recommendation — the student can always access both."""
            },
            {
                "role": "user",
                "content": f"Analyse these exam questions and identify knowledge gaps:\n\n{questions_text}"
            }
        ]
    )

    raw = response.choices[0].message.content.strip()

    try:
        gaps = json.loads(raw)
        return gaps
    except json.JSONDecodeError:
        start = raw.find("[")
        end = raw.rfind("]") + 1
        if start != -1 and end != 0:
            try:
                return json.loads(raw[start:end])
            except json.JSONDecodeError:
                return []
        return []


def generate_diagnostic(summary: str, topic: str = '') -> list:
    prompt = f"Based on this content:\n\n{summary}" if summary else f"Based on the topic: {topic}"

    response = client.chat.completions.create(
        model="deepseek-ai/DeepSeek-V4-Pro",
        messages=[
            {
                "role": "system",
                "content": """You are an educational assessment tool. Generate exactly 5 diagnostic MCQ questions to gauge a student's proficiency.

Return ONLY a JSON array, no explanation, no markdown, no backticks. Format exactly like this:
[
  {
    "question": "The question text here?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correct": 0
  }
]

'correct' is the index (0-3) of the correct option.
Make questions progressively harder. Cover different aspects of the topic."""
            },
            {
                "role": "user",
                "content": prompt
            }
        ]
    )

    raw = response.choices[0].message.content.strip()

    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        start = raw.find("[")
        end = raw.rfind("]") + 1
        if start != -1 and end != 0:
            try:
                return json.loads(raw[start:end])
            except json.JSONDecodeError:
                return []
        return []


def generate_flashcards(topic: str, level: str, extracted_text: str = '') -> list:
    context = f"Based on this content:\n\n{extracted_text}\n\n" if extracted_text else ""

    response = client.chat.completions.create(
        model="deepseek-ai/DeepSeek-V4-Pro",
        messages=[
            {
                "role": "system",
                "content": """You are a flashcard generator. Generate exactly 8 flashcards for the given topic and difficulty level.

Each flashcard has a question on the front and a concise answer on the back.

Return ONLY a JSON array, no explanation, no markdown, no backticks. Format exactly like this:
[
  {
    "question": "Question text?",
    "answer": "Concise answer here."
  }
]

Adjust difficulty: Weak = foundational concepts, Moderate = applied problems, Strong = advanced/complex."""
            },
            {
                "role": "user",
                "content": f"{context}Generate flashcards for topic: {topic}\nDifficulty level: {level}"
            }
        ]
    )

    raw = response.choices[0].message.content.strip()

    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        start = raw.find("[")
        end = raw.rfind("]") + 1
        if start != -1 and end != 0:
            try:
                return json.loads(raw[start:end])
            except json.JSONDecodeError:
                return []
        return []


def generate_freewrite(topic: str, level: str, extracted_text: str = '') -> list:
    context = f"Based on this content:\n\n{extracted_text}\n\n" if extracted_text else ""

    response = client.chat.completions.create(
        model="deepseek-ai/DeepSeek-V4-Pro",
        messages=[
            {
                "role": "system",
                "content": """You are a free write question generator. Generate exactly 5 open-ended questions for the given topic and difficulty level.

Each question should require a written explanation or solution.

Return ONLY a JSON array, no explanation, no markdown, no backticks. Format exactly like this:
[
  {
    "question": "Explain in detail how...?"
  }
]

Adjust difficulty: Weak = foundational concepts, Moderate = applied problems, Strong = advanced/complex."""
            },
            {
                "role": "user",
                "content": f"{context}Generate free write questions for topic: {topic}\nDifficulty level: {level}"
            }
        ]
    )

    raw = response.choices[0].message.content.strip()

    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        start = raw.find("[")
        end = raw.rfind("]") + 1
        if start != -1 and end != 0:
            try:
                return json.loads(raw[start:end])
            except json.JSONDecodeError:
                return []
        return []


def grade_freewrite(topic: str, question: str, answer: str) -> dict:
    response = client.chat.completions.create(
        model="deepseek-ai/DeepSeek-V4-Pro",
        messages=[
            {
                "role": "system",
                "content": """You are an AI grader for STEM subjects. Assess the student's answer for conceptual accuracy, completeness, and clarity.

Return ONLY a JSON object, no explanation, no markdown, no backticks:

{
  "score": 7,
  "feedback": "Brief encouraging feedback on what was right and what was missing."
}

Score is an integer from 0-10. Be honest but encouraging."""
            },
            {
                "role": "user",
                "content": f"Topic: {topic}\nQuestion: {question}\nStudent answer: {answer}\n\nGrade this answer out of 10."
            }
        ]
    )

    raw = response.choices[0].message.content.strip()

    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        return {"score": 5, "feedback": "Could not parse grade. Please try again."}


def evaluate_diagnostic(questions: list, answers: list) -> dict:
    score = 0
    total = len(questions)
    wrong_topics = []

    for i, q in enumerate(questions):
        if i < len(answers):
            if answers[i] == q['correct']:
                score += 1
            else:
                wrong_topics.append(q['question'])

    percentage = round((score / total) * 100) if total > 0 else 0

    if percentage >= 80:
        mastery = 'Strong'
    elif percentage >= 50:
        mastery = 'Moderate'
    else:
        mastery = 'Weak'

    return {
        "score": score,
        "total": total,
        "percentage": percentage,
        "mastery": mastery,
        "wrong_topics": wrong_topics
    }


def generate_quiz(topic: str, level: str, extracted_text: str = '') -> list:
    context = f"Based on this content:\n\n{extracted_text}\n\n" if extracted_text else ""

    response = client.chat.completions.create(
        model="deepseek-ai/DeepSeek-V4-Pro",
        messages=[
            {
                "role": "system",
                "content": """You are a quiz generator. Generate exactly 8 MCQ questions for the given topic and difficulty level.

Return ONLY a JSON array, no explanation, no markdown, no backticks. Format exactly like this:
[
  {
    "question": "Question text here?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correct": 0,
    "explanation": "Brief explanation of why this is correct."
  }
]

'correct' is the index (0-3) of the correct answer.
Adjust difficulty based on level: Weak = foundational, Moderate = applied, Strong = advanced."""
            },
            {
                "role": "user",
                "content": f"{context}Generate a quiz for topic: {topic}\nDifficulty level: {level}"
            }
        ]
    )

    raw = response.choices[0].message.content.strip()

    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        start = raw.find("[")
        end = raw.rfind("]") + 1
        if start != -1 and end != 0:
            try:
                return json.loads(raw[start:end])
            except json.JSONDecodeError:
                return []
        return []