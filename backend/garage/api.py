from datetime import date
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.db import IntegrityError, transaction
from rest_framework import generics, serializers, viewsets
from rest_framework.permissions import AllowAny

from .models import Maintenance, Vehicle

User = get_user_model()


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, trim_whitespace=False)

    class Meta:
        model = User
        fields = ["username", "password"]

    def validate(self, attrs):
        try:
            validate_password(attrs["password"], User(username=attrs["username"]))
        except ValidationError as error:
            raise serializers.ValidationError({"password": error.messages}) from error
        return attrs

    def create(self, validated_data):
        try:
            with transaction.atomic():
                return User.objects.create_user(**validated_data)
        except IntegrityError as error:
            raise serializers.ValidationError({"username": "This username is already in use."}) from error


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]


class VehicleSerializer(serializers.ModelSerializer):
    year = serializers.IntegerField(min_value=1900)
    mileage = serializers.IntegerField(min_value=0, max_value=2147483647)

    class Meta:
        model = Vehicle
        fields = ["id", "name", "number", "year", "fuel", "mileage"]

    def validate_number(self, value):
        number = "".join(value.split()).upper()
        if not number or len(number) > 32:
            raise serializers.ValidationError("Enter a registration number of up to 32 characters.")
        return number

    def validate_year(self, value):
        if value > date.today().year:
            raise serializers.ValidationError("Manufacturing year cannot be in the future.")
        return value


class MaintenanceSerializer(serializers.ModelSerializer):
    nextDate = serializers.DateField(source="next_date", required=False, allow_null=True)
    cost = serializers.DecimalField(max_digits=12, decimal_places=2, min_value=Decimal("0"))
    vehicleLabel = serializers.SerializerMethodField()

    class Meta:
        model = Maintenance
        fields = ["id", "vehicle", "vehicleLabel", "service", "date", "nextDate", "cost", "status"]

    def get_fields(self):
        fields = super().get_fields()
        fields["vehicle"].queryset = Vehicle.objects.filter(owner=self.context["request"].user)
        return fields

    def get_vehicleLabel(self, record):
        return f"{record.vehicle.name} - {record.vehicle.number}"


class VehicleViewSet(viewsets.ModelViewSet):
    serializer_class = VehicleSerializer

    def get_queryset(self):
        return Vehicle.objects.filter(owner=self.request.user)

    def perform_create(self, serializer):
        self.save_vehicle(serializer, owner=self.request.user)

    def perform_update(self, serializer):
        self.save_vehicle(serializer)

    def save_vehicle(self, serializer, **kwargs):
        try:
            with transaction.atomic():
                serializer.save(**kwargs)
        except IntegrityError as error:
            raise serializers.ValidationError({"number": "Vehicle already registered."}) from error


class MaintenanceViewSet(viewsets.ModelViewSet):
    serializer_class = MaintenanceSerializer

    def get_queryset(self):
        return Maintenance.objects.filter(vehicle__owner=self.request.user).select_related("vehicle")

