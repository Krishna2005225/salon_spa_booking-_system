"""
Function-based REST API views for the Salon & Spa Booking System.
Each module (Customer, Service, Stylist, Appointment, Payment) exposes
four CRUD endpoints. Data is persisted in MongoDB Atlas via PyMongo.
"""
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
import json
from bson import ObjectId

from . import db


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------
def parse_json(request):
    try:
        return json.loads(request.body or b"{}")
    except json.JSONDecodeError:
        return {}


def serialize(doc):
    """Convert a Mongo document into a JSON-safe dict."""
    if doc is None:
        return None
    doc = dict(doc)
    if "_id" in doc:
        doc["id"] = str(doc.pop("_id"))
    return doc


def json_ok(data, status=200):
    return JsonResponse(data, status=status, safe=False)


def json_err(message, status=400):
    return JsonResponse({"error": message}, status=status)


# ---------------------------------------------------------------------------
# Customer Management  /api/customers
# ---------------------------------------------------------------------------
@csrf_exempt
@require_http_methods(["POST"])
def customer_add(request):
    data = parse_json(request)
    required = ["full_name", "email", "phone", "gender", "password"]
    if not all(data.get(f) for f in required):
        return json_err("Missing required customer fields")
    if db.customers_collection().find_one({"email": data["email"]}):
        return json_err("Email already registered", 409)
    customer_id = db.next_id("customers", "customer_id")
    doc = {
        "customer_id": customer_id,
        "full_name": data["full_name"],
        "email": data["email"],
        "phone": data["phone"],
        "gender": data["gender"],
        "password": data["password"],
    }
    db.customers_collection().insert_one(doc)
    doc = serialize(doc)
    return json_ok({"message": "Customer registered", "customer": doc}, 201)


@csrf_exempt
@require_http_methods(["GET"])
def customer_list(request):
    docs = list(db.customers_collection().find())
    return json_ok([serialize(d) for d in docs])


@csrf_exempt
@require_http_methods(["PUT"])
def customer_update(request, pk):
    data = parse_json(request)
    update = {k: data[k] for k in ["full_name", "email", "phone", "gender", "password"] if k in data}
    if not update:
        return json_err("No updatable fields supplied")
    res = db.customers_collection().find_one_and_update(
        {"customer_id": int(pk)},
        {"$set": update},
        return_document=True,
    )
    if not res:
        return json_err("Customer not found", 404)
    return json_ok({"message": "Customer updated", "customer": serialize(res)})


@csrf_exempt
@require_http_methods(["DELETE"])
def customer_delete(request, pk):
    res = db.customers_collection().delete_one({"customer_id": int(pk)})
    if res.deleted_count == 0:
        return json_err("Customer not found", 404)
    return json_ok({"message": "Customer deleted"})


# ---------------------------------------------------------------------------
# Service Management  /api/services
# ---------------------------------------------------------------------------
@csrf_exempt
@require_http_methods(["POST"])
def service_add(request):
    data = parse_json(request)
    required = ["service_name", "category", "duration", "price", "description"]
    if not all(k in data for k in required):
        return json_err("Missing required service fields")
    service_id = db.next_id("services", "service_id")
    doc = {
        "service_id": service_id,
        "service_name": data["service_name"],
        "category": data["category"],
        "duration": int(data["duration"]),
        "price": float(data["price"]),
        "description": data["description"],
    }
    db.services_collection().insert_one(doc)
    return json_ok({"message": "Service added", "service": serialize(doc)}, 201)


@csrf_exempt
@require_http_methods(["GET"])
def service_list(request):
    category = request.GET.get("category")
    query = {}
    if category:
        query["category"] = category
    docs = list(db.services_collection().find(query))
    return json_ok([serialize(d) for d in docs])


@csrf_exempt
@require_http_methods(["PUT"])
def service_update(request, pk):
    data = parse_json(request)
    update = {
        k: data[k]
        for k in ["service_name", "category", "duration", "price", "description"]
        if k in data
    }
    if "duration" in update:
        update["duration"] = int(update["duration"])
    if "price" in update:
        update["price"] = float(update["price"])
    if not update:
        return json_err("No updatable fields supplied")
    res = db.services_collection().find_one_and_update(
        {"service_id": int(pk)},
        {"$set": update},
        return_document=True,
    )
    if not res:
        return json_err("Service not found", 404)
    return json_ok({"message": "Service updated", "service": serialize(res)})


@csrf_exempt
@require_http_methods(["DELETE"])
def service_delete(request, pk):
    res = db.services_collection().delete_one({"service_id": int(pk)})
    if res.deleted_count == 0:
        return json_err("Service not found", 404)
    return json_ok({"message": "Service deleted"})


# ---------------------------------------------------------------------------
# Stylist Management  /api/stylists
# ---------------------------------------------------------------------------
@csrf_exempt
@require_http_methods(["POST"])
def stylist_add(request):
    data = parse_json(request)
    required = ["stylist_name", "specialization", "experience", "phone", "availability"]
    if not all(k in data for k in required):
        return json_err("Missing required stylist fields")
    stylist_id = db.next_id("stylists", "stylist_id")
    doc = {
        "stylist_id": stylist_id,
        "stylist_name": data["stylist_name"],
        "specialization": data["specialization"],
        "experience": int(data["experience"]),
        "phone": data["phone"],
        "availability": data["availability"],
    }
    db.stylists_collection().insert_one(doc)
    return json_ok({"message": "Stylist added", "stylist": serialize(doc)}, 201)


@csrf_exempt
@require_http_methods(["GET"])
def stylist_list(request):
    docs = list(db.stylists_collection().find())
    return json_ok([serialize(d) for d in docs])


@csrf_exempt
@require_http_methods(["PUT"])
def stylist_update(request, pk):
    data = parse_json(request)
    update = {
        k: data[k]
        for k in ["stylist_name", "specialization", "experience", "phone", "availability"]
        if k in data
    }
    if "experience" in update:
        update["experience"] = int(update["experience"])
    if not update:
        return json_err("No updatable fields supplied")
    res = db.stylists_collection().find_one_and_update(
        {"stylist_id": int(pk)},
        {"$set": update},
        return_document=True,
    )
    if not res:
        return json_err("Stylist not found", 404)
    return json_ok({"message": "Stylist updated", "stylist": serialize(res)})


@csrf_exempt
@require_http_methods(["DELETE"])
def stylist_delete(request, pk):
    res = db.stylists_collection().delete_one({"stylist_id": int(pk)})
    if res.deleted_count == 0:
        return json_err("Stylist not found", 404)
    return json_ok({"message": "Stylist deleted"})


# ---------------------------------------------------------------------------
# Appointment Management  /api/appointments
# ---------------------------------------------------------------------------
@csrf_exempt
@require_http_methods(["POST"])
def appointment_add(request):
    data = parse_json(request)
    required = ["customer_name", "stylist_name", "service_name", "appointment_date", "appointment_time", "total_amount"]
    if not all(k in data for k in required):
        return json_err("Missing required appointment fields")
    appointment_id = db.next_id("appointments", "appointment_id")
    doc = {
        "appointment_id": appointment_id,
        "customer_name": data["customer_name"],
        "stylist_name": data["stylist_name"],
        "service_name": data["service_name"],
        "appointment_date": data["appointment_date"],
        "appointment_time": data["appointment_time"],
        "total_amount": float(data["total_amount"]),
        "appointment_status": data.get("appointment_status", "Booked"),
    }
    db.appointments_collection().insert_one(doc)
    return json_ok({"message": "Appointment booked", "appointment": serialize(doc)}, 201)


@csrf_exempt
@require_http_methods(["GET"])
def appointment_list(request):
    customer = request.GET.get("customer_name")
    query = {}
    if customer:
        query["customer_name"] = customer
    docs = list(db.appointments_collection().find(query))
    return json_ok([serialize(d) for d in docs])


@csrf_exempt
@require_http_methods(["PUT"])
def appointment_update(request, pk):
    data = parse_json(request)
    update = {
        k: data[k]
        for k in [
            "customer_name", "stylist_name", "service_name",
            "appointment_date", "appointment_time", "total_amount",
            "appointment_status",
        ]
        if k in data
    }
    if "total_amount" in update:
        update["total_amount"] = float(update["total_amount"])
    if not update:
        return json_err("No updatable fields supplied")
    res = db.appointments_collection().find_one_and_update(
        {"appointment_id": int(pk)},
        {"$set": update},
        return_document=True,
    )
    if not res:
        return json_err("Appointment not found", 404)
    return json_ok({"message": "Appointment updated", "appointment": serialize(res)})


@csrf_exempt
@require_http_methods(["DELETE"])
def appointment_delete(request, pk):
    res = db.appointments_collection().delete_one({"appointment_id": int(pk)})
    if res.deleted_count == 0:
        return json_err("Appointment not found", 404)
    return json_ok({"message": "Appointment deleted"})


# ---------------------------------------------------------------------------
# Payment Management  /api/payments
# ---------------------------------------------------------------------------
@csrf_exempt
@require_http_methods(["POST"])
def payment_add(request):
    data = parse_json(request)
    required = ["customer_name", "appointment_id", "amount", "payment_method", "payment_status", "payment_date"]
    if not all(k in data for k in required):
        return json_err("Missing required payment fields")
    payment_id = db.next_id("payments", "payment_id")
    doc = {
        "payment_id": payment_id,
        "customer_name": data["customer_name"],
        "appointment_id": int(data["appointment_id"]),
        "amount": float(data["amount"]),
        "payment_method": data["payment_method"],
        "payment_status": data["payment_status"],
        "payment_date": data["payment_date"],
    }
    db.payments_collection().insert_one(doc)
    return json_ok({"message": "Payment recorded", "payment": serialize(doc)}, 201)


@csrf_exempt
@require_http_methods(["GET"])
def payment_list(request):
    customer = request.GET.get("customer_name")
    query = {}
    if customer:
        query["customer_name"] = customer
    docs = list(db.payments_collection().find(query))
    return json_ok([serialize(d) for d in docs])


@csrf_exempt
@require_http_methods(["PUT"])
def payment_update(request, pk):
    data = parse_json(request)
    update = {
        k: data[k]
        for k in ["customer_name", "appointment_id", "amount", "payment_method", "payment_status", "payment_date"]
        if k in data
    }
    if "appointment_id" in update:
        update["appointment_id"] = int(update["appointment_id"])
    if "amount" in update:
        update["amount"] = float(update["amount"])
    if not update:
        return json_err("No updatable fields supplied")
    res = db.payments_collection().find_one_and_update(
        {"payment_id": int(pk)},
        {"$set": update},
        return_document=True,
    )
    if not res:
        return json_err("Payment not found", 404)
    return json_ok({"message": "Payment updated", "payment": serialize(res)})


@csrf_exempt
@require_http_methods(["DELETE"])
def payment_delete(request, pk):
    res = db.payments_collection().delete_one({"payment_id": int(pk)})
    if res.deleted_count == 0:
        return json_err("Payment not found", 404)
    return json_ok({"message": "Payment deleted"})


# ---------------------------------------------------------------------------
# Auth + seed
# ---------------------------------------------------------------------------
@csrf_exempt
@require_http_methods(["POST"])
def customer_login(request):
    data = parse_json(request)
    email = data.get("email")
    password = data.get("password")
    if not email or not password:
        return json_err("Email and password required")
    cust = db.customers_collection().find_one({"email": email, "password": password})
    if not cust:
        return json_err("Invalid credentials", 401)
    return json_ok({"message": "Login successful", "customer": serialize(cust)})


@csrf_exempt
@require_http_methods(["POST"])
def admin_login(request):
    data = parse_json(request)
    if data.get("email") == "admin@salon.com" and data.get("password") == "admin123":
        return json_ok({"message": "Admin login successful", "admin": {"email": "admin@salon.com"}})
    return json_err("Invalid admin credentials", 401)


@csrf_exempt
@require_http_methods(["GET"])
def seed_data(request):
    """Seed sample data into MongoDB Atlas collections."""
    db.seed_sample_data()
    return json_ok({"message": "Sample data seeded"})
