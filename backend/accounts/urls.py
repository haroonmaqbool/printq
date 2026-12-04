# PrintQ - CSCS342 Web Application Development
# Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
#
# All of these are under /api/auth/

from django.urls import path

from . import views

urlpatterns = [
    path("register/", views.register),
    path("verify/<str:uid>/<str:token>/", views.verify_email),
    path("resend-verification/", views.resend_verification),
    path("login/", views.login),
    path("logout/", views.logout),
    path("me/", views.me),
]
