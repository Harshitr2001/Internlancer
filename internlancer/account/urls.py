from django.urls import path

from . import views

urlpatterns = [
    path("token", views.LoginView.as_view(), name="login"),
    path("register", views.RegisterView.as_view(), name="register"),
    path("me", views.CurrentUserView.as_view(), name="me"),
    path("me/resume", views.ResumeView.as_view(), name="my-resume"),
]
