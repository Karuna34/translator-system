from django.contrib.auth.models import User
from django.contrib.auth import authenticate
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
import json

# ---------------- AUTH SYSTEM ----------------

@csrf_exempt
def register(request):
    if request.method != "POST":
        return JsonResponse({"error": "Invalid request"}, status=405)

    data = json.loads(request.body)

    username = data.get("username")
    email = data.get("email")
    password = data.get("password")

    if not username or not email or not password:
        return JsonResponse({"error": "All fields are required"}, status=400)

    if User.objects.filter(email=email).exists():
        return JsonResponse({"error": "Email already registered"}, status=400)

    User.objects.create_user(
        username=username,
        email=email,
        password=password
    )

    return JsonResponse(
        {"message": "User registered successfully"},
        status=201
    )


@csrf_exempt
def login_view(request):
    if request.method != "POST":
        return JsonResponse({"error": "Invalid request"}, status=405)

    data = json.loads(request.body)
    email = data.get("email")
    password = data.get("password")

    if not email or not password:
        return JsonResponse({"error": "All fields are required"}, status=400)

    try:
        user_obj = User.objects.get(email=email)
    except User.DoesNotExist:
        return JsonResponse({"error": "Email not found"}, status=401)

    user = authenticate(username=user_obj.username, password=password)

    if user is None:
        return JsonResponse({"error": "Incorrect password"}, status=401)

    return JsonResponse(
        {
            "message": "Login successful",
            "user_id": user.id,
            "email": user.email,
        },
        status=200
    )


# ---------------- MEDIAPIPE TEST ----------------

from rest_framework.decorators import api_view
from rest_framework.response import Response
import mediapipe as mp


@api_view(["GET"])
def test_mediapipe(request):
    mp_hands = mp.solutions.hands
    return Response({"message": "MediaPipe is working ✅"})


# ---------------- AI TRANSLATOR ----------------

import re
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM

model_name = "facebook/nllb-200-distilled-600M"

tokenizer = AutoTokenizer.from_pretrained(model_name)
model = AutoModelForSeq2SeqLM.from_pretrained(model_name)


def is_nepali(text):
    return bool(re.search(r'[\u0900-\u097F]', text))


@csrf_exempt
def translate_text(request):

    if request.method != "POST":
        return JsonResponse({"error": "Invalid request"}, status=405)

    data = json.loads(request.body)

    text = data.get("text")

    if not text:
        return JsonResponse({"error": "Text is required"}, status=400)

    inputs = tokenizer(text, return_tensors="pt")

    if is_nepali(text):
        target_lang = "eng_Latn"
    else:
        target_lang = "npi_Deva"

    translated_tokens = model.generate(
        **inputs,
        forced_bos_token_id=tokenizer.convert_tokens_to_ids(target_lang)
    )

    translated_text = tokenizer.batch_decode(
        translated_tokens,
        skip_special_tokens=True
    )[0]

    return JsonResponse({
        "translation": translated_text
    })