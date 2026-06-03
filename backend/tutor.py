from client import client


def get_tutor_response(topic: str, description: str, history: list, message: str) -> str:
    system_prompt = f"""You are a Socratic STEM tutor. The student is weak in: {topic}.
Their specific struggle is: {description}

Rules you must follow:
- Never give direct answers
- Ask one question at a time
- Guide the student toward the answer through questions
- Acknowledge what they get right before pushing further
- If they're completely lost, give a small hint then ask again
- Keep responses concise, maximum 3 sentences

Start by asking what they already know about the topic."""

    messages = [{"role": "system", "content": system_prompt}]
    messages.extend(history)
    messages.append({"role": "user", "content": message})

    response = client.chat.completions.create(
        model="deepseek-ai/DeepSeek-V4-Pro",
        messages=messages
    )

    return response.choices[0].message.content.strip()
