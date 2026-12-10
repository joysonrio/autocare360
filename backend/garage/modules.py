import re
from decimal import Decimal

from django.db import transaction
from rest_framework import serializers, status
from rest_framework.exceptions import NotFound
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import ModuleRecord, Vehicle


def normalize_plate(value):
    return re.sub(r"[\s-]", "", value).upper()


class PlateInput(serializers.Serializer):
    plate = serializers.RegexField(r"^[A-Za-z0-9 -]{2,32}$")

    def analyze(self, vehicle, data):
        plate = normalize_plate(data["plate"])
        if len(plate) < 2:
            raise serializers.ValidationError({"plate": "Enter at least two letters or digits."})
        return {"Normalized plate": plate, "Matches selected vehicle": "Yes" if plate == normalize_plate(vehicle.number) else "No"}


class RentalInput(serializers.Serializer):
    renter = serializers.CharField(max_length=120)
    start = serializers.DateField()
    end = serializers.DateField()

    def analyze(self, vehicle, data):
        if data["end"] <= data["start"]:
            raise serializers.ValidationError({"end": "Return date must follow pickup."})
        starts, ends = data["start"].isoformat(), data["end"].isoformat()
        if ModuleRecord.objects.filter(vehicle=vehicle, module="rental", inputs__start__lt=ends, inputs__end__gt=starts).exists():
            raise serializers.ValidationError({"start": "This vehicle already has a booking during those dates."})
        return {"Booked days": (data["end"] - data["start"]).days}


class EmergencyInput(serializers.Serializer):
    location = serializers.CharField(max_length=200)
    incident = serializers.CharField(max_length=500)

    def analyze(self, vehicle, data):
        return {"Status": "Logged in AutoCare360", "External dispatch": "None"}


class TwinInput(serializers.Serializer):
    annualDistance = serializers.IntegerField(min_value=0, max_value=1000000)
    months = serializers.IntegerField(min_value=1, max_value=120)

    def analyze(self, vehicle, data):
        return {
            "Current odometer (km)": vehicle.mileage,
            "Projected odometer (km)": vehicle.mileage + round(data["annualDistance"] * data["months"] / 12),
        }


class InvoiceInput(serializers.Serializer):
    reference = serializers.CharField(max_length=80)
    subtotal = serializers.DecimalField(max_digits=12, decimal_places=2, min_value=0)
    tax = serializers.DecimalField(max_digits=12, decimal_places=2, min_value=0)
    billed = serializers.DecimalField(max_digits=12, decimal_places=2, min_value=0)

    def analyze(self, vehicle, data):
        expected = data["subtotal"] + data["tax"]
        difference = data["billed"] - expected
        return {"Expected total (INR)": str(expected), "Difference (INR)": str(difference), "Totals match": "Yes" if difference == Decimal(0) else "No"}


MODULE_INPUTS = {
    ModuleRecord.Module.PLATES: PlateInput,
    ModuleRecord.Module.RENTAL: RentalInput,
    ModuleRecord.Module.EMERGENCY: EmergencyInput,
    ModuleRecord.Module.TWIN: TwinInput,
    ModuleRecord.Module.INVOICE: InvoiceInput,
}


class RecordInput(serializers.Serializer):
    vehicle = serializers.IntegerField(min_value=1)
    inputs = serializers.DictField()


class RecordOutput(serializers.ModelSerializer):
    vehicleLabel = serializers.CharField(source="vehicle.name")

    class Meta:
        model = ModuleRecord
        fields = ["id", "vehicleLabel", "inputs", "result", "created_at"]


class ModuleView(APIView):
    def get(self, request, module):
        if module not in MODULE_INPUTS:
            raise NotFound()
        records = ModuleRecord.objects.filter(module=module, vehicle__owner=request.user).select_related("vehicle")
        return Response({"records": RecordOutput(records[:100], many=True).data})

    def post(self, request, module):
        input_class = MODULE_INPUTS.get(module)
        if input_class is None:
            raise NotFound()
        record = RecordInput(data=request.data)
        record.is_valid(raise_exception=True)
        fields = input_class(data=record.validated_data["inputs"])
        fields.is_valid(raise_exception=True)
        with transaction.atomic():
            vehicle = Vehicle.objects.select_for_update().filter(owner=request.user, pk=record.validated_data["vehicle"]).first()
            if vehicle is None:
                raise NotFound("Vehicle not found.")
            result = fields.analyze(vehicle, fields.validated_data)
            saved = ModuleRecord.objects.create(vehicle=vehicle, module=module, inputs=dict(fields.data), result=result)
        return Response(RecordOutput(saved).data, status=status.HTTP_201_CREATED)

