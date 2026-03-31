from django.urls import path
from .views import register, login_view, translate_text, test_mediapipe

urlpatterns = [
    path("register/", register),
    path("login/", login_view),
    path("translate/", translate_text),
    path("mediapipe-test/", test_mediapipe),
]