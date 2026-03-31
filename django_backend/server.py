# server.py
from flask import Flask, request, jsonify
import cv2
import numpy as np
import mediapipe as mp
import base64

app = Flask(__name__)

mp_hands = mp.solutions.hands
hands = mp_hands.Hands(static_image_mode=True)

def detect_gesture(landmarks):
    # Finger tips
    thumb_tip = landmarks[4]
    index_tip = landmarks[8]
    middle_tip = landmarks[12]
    ring_tip = landmarks[16]
    pinky_tip = landmarks[20]

    # Base joints
    index_base = landmarks[6]
    middle_base = landmarks[10]
    ring_base = landmarks[14]
    pinky_base = landmarks[18]

    # Count fingers up
    fingers = []

    fingers.append(index_tip.y < index_base.y)
    fingers.append(middle_tip.y < middle_base.y)
    fingers.append(ring_tip.y < ring_base.y)
    fingers.append(pinky_tip.y < pinky_base.y)

    total_up = fingers.count(True)

    # 👍 YES (only thumb up)
    if thumb_tip.y < index_tip.y and total_up == 0:
        return "👍 YES"

    # 👎 NO (thumb down)
    if thumb_tip.y > index_tip.y and total_up == 0:
        return "👎 NO"

    # ✋ WAIT (all fingers up)
    if total_up == 4:
        return "✋ WAIT"

    # 👌 OK (thumb + index close)
    distance = abs(thumb_tip.x - index_tip.x)
    if distance < 0.05:
        return "👌 OK"

    return "Unknown Gesture"

@app.route('/detect', methods=['POST'])
def detect():
    data = request.json['image']

    img_data = base64.b64decode(data)
    np_arr = np.frombuffer(img_data, np.uint8)
    frame = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)

    rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    result = hands.process(rgb)

    gesture = "No Hand Detected"

    if result.multi_hand_landmarks:
        for hand_landmarks in result.multi_hand_landmarks:
            landmarks = hand_landmarks.landmark
            gesture = detect_gesture(landmarks)

    return jsonify({"gesture": gesture})

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)