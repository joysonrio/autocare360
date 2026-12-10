from django.urls import include, path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from garage.modules import ModuleView
from garage.api import MaintenanceViewSet, RegisterView, VehicleViewSet

router = DefaultRouter()
router.register("vehicles", VehicleViewSet, basename="vehicle")
router.register("maintenance", MaintenanceViewSet, basename="maintenance")

urlpatterns = [
    path("api/auth/register/", RegisterView.as_view()),
    path("api/auth/token/", TokenObtainPairView.as_view()),
    path("api/auth/refresh/", TokenRefreshView.as_view()),
    path("api/modules/<slug:module>/", ModuleView.as_view()),
    path("api/", include(router.urls)),
]


