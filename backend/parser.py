import fitz
import base64

from client import client


def parse_text(text: str) -> str:
    return text.strip()


def parse_pdf(file) -> str:
    doc = fitz.open(stream=file.read(), filetype="pdf")
    full_text = ""
    for page in doc:
        full_text += page.get_text()
    return full_text.strip()


def parse_image(file) -> str:
    image_data = base64.b64encode(file.read()).decode("utf-8")
    file.seek(0)

    # Detect mime type from filename
    filename = file.filename.lower()
    if filename.endswith(".png"):
        mime = "image/png"
    elif filename.endswith(".jpg") or filename.endswith(".jpeg"):
        mime = "image/jpeg"
    else:
        mime = "image/jpeg"  # default fallback

    response = client.chat.completions.create(
        model="google/gemma-4-31B-it",
        messages=[
            {
                "role": "user",
                "content": [
                    {
                        "type": "image_url",
                        "image_url": {
                            "url": f"data:{mime};base64,{image_data}"
                        }
                    },
                    {
                        "type": "text",
                        "text": "Extract all exam questions from this image as a numbered list. Return only the questions, nothing else."
                    }
                ]
            }
        ]
    )
    return response.choices[0].message.content.strip()
