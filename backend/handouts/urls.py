# PrintQ - CSCS342 Web Application Development
# Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)

from rest_framework.routers import DefaultRouter

from .views import HandoutViewSet

router = DefaultRouter()
router.register("", HandoutViewSet, basename="handout")

urlpatterns = router.urls
