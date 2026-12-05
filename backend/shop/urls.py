# PrintQ - CSCS342 Web Application Development
# Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)

from django.urls import path

from . import views

urlpatterns = [
    path("locations/", views.locations),
    path("queue/", views.queue),
    path("orders/<int:pk>/status/", views.change_status),
    path("prices/", views.prices),
    path("stats/", views.stats),
    path("totals/", views.shop_totals),
]
