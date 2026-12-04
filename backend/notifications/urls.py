# PrintQ - CSCS342 Web Application Development
# Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)

from django.urls import path

from . import views

urlpatterns = [
    path("", views.notification_list),
    path("<int:pk>/read/", views.mark_read),
]
