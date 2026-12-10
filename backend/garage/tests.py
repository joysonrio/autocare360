from rest_framework.test import APITestCase


class AccountWorkflowTests(APITestCase):
    def sign_in(self, username):
        credentials = {"username": username, "password": "Blue-Car!93-Garage"}
        self.assertEqual(self.client.post("/api/auth/register/", credentials).status_code, 201)
        issued = self.client.post("/api/auth/token/", credentials)
        self.assertEqual(issued.status_code, 200)
        refreshed = self.client.post("/api/auth/refresh/", {"refresh": issued.data["refresh"]})
        self.assertEqual(refreshed.status_code, 200)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {refreshed.data['access']}")

    def test_vehicle_and_maintenance_are_account_owned(self):
        self.assertEqual(self.client.get("/api/vehicles/").status_code, 401)
        self.sign_in("driver_one")
        vehicle = {"name": "Test Car", "number": "AB 123", "year": 2020, "fuel": "Petrol", "mileage": 10000}
        added = self.client.post("/api/vehicles/", vehicle)
        self.assertEqual(added.status_code, 201, added.data)
        vehicle_id = added.data["id"]
        self.assertEqual(self.client.post("/api/vehicles/", {**vehicle, "number": "ab123"}).status_code, 400)
        entry = {
            "vehicle": vehicle_id, "service": "General Service", "date": "2025-01-01",
            "nextDate": None, "cost": "100.00",
        }
        saved = self.client.post("/api/maintenance/", entry, format="json")
        self.assertEqual(saved.status_code, 201, saved.data)
        record_url = f"/api/maintenance/{saved.data['id']}/"
        self.assertEqual(self.client.patch(record_url, {"status": "Completed"}).status_code, 200)
        self.sign_in("driver_two")
        self.assertEqual(self.client.get("/api/vehicles/").data, [])
        self.assertEqual(self.client.get("/api/maintenance/").data, [])
        self.assertEqual(self.client.get(record_url).status_code, 404)
        self.assertEqual(self.client.post("/api/maintenance/", entry, format="json").status_code, 400)

    def test_module_workflows_and_account_isolation(self):
        self.assertEqual(self.client.get("/api/modules/plates/").status_code, 401)
        self.sign_in("module_owner")
        vehicle = self.client.post("/api/vehicles/", {
            "name": "Test Car", "number": "AB-123", "year": 2020, "fuel": "Petrol", "mileage": 10000,
        }).data["id"]
        workflows = {
            "plates": ({"plate": "AB 123"}, "Matches selected vehicle", "Yes"),
            "rental": ({"renter": "Test driver", "start": "2027-01-01", "end": "2027-01-03"}, "Booked days", 2),
            "emergency": ({"location": "Garage", "incident": "Test incident"}, "External dispatch", "None"),
            "twin": ({"annualDistance": 12000, "months": 6}, "Projected odometer (km)", 16000),
            "invoice": ({"reference": "ABC", "subtotal": "100.00", "tax": "10.00", "billed": "120.00"}, "Difference (INR)", "10.00"),
        }
        for module, (inputs, key, expected) in workflows.items():
            url = f"/api/modules/{module}/"
            saved = self.client.post(url, {"vehicle": vehicle, "inputs": inputs}, format="json")
            self.assertEqual(saved.status_code, 201, saved.data)
            self.assertEqual(saved.data["result"][key], expected)
            self.assertEqual(len(self.client.get(url).data["records"]), 1)
        self.assertEqual(self.client.post("/api/modules/rental/", {
            "vehicle": vehicle, "inputs": {"renter": "Other", "start": "2027-01-02", "end": "2027-01-04"},
        }, format="json").status_code, 400)
        self.sign_in("other_driver")
        self.assertEqual(self.client.get("/api/modules/plates/").data["records"], [])
        self.assertEqual(self.client.post("/api/modules/plates/", {
            "vehicle": vehicle, "inputs": {"plate": "AB123"},
        }, format="json").status_code, 404)
