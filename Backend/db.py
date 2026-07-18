"""
MongoDB Atlas connection helper.
Provides a shared PyMongo client, per-collection accessors,
auto-incrementing IDs, and a sample-data seeder used by views.py.
"""
from pymongo import MongoClient
try:
    from pymongo.server_api import ServerApi
except Exception:
    ServerApi = None

MONGO_URI = (
    "mongodb+srv://krishnadarapaneni85_db_user:KRISHNA%40681d"
    "@cluster0.63tdiai.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0"
)

_client = None
_db = None


def get_client():
    global _client
    if _client is None:
        kwargs = {"serverSelectionTimeoutMS": 30000}
        if ServerApi is not None:
            kwargs["server_api"] = ServerApi("1")
        _client = MongoClient(MONGO_URI, **kwargs)
    return _client


def get_db():
    global _db
    if _db is None:
        _db = get_client().get_database("salon_spa_db")
    return _db


def get_collection(name):
    return get_db().get_collection(name)


# Convenience accessors for each module.
def customers_collection():
    return get_collection("customers")


def services_collection():
    return get_collection("services")


def stylists_collection():
    return get_collection("stylists")


def appointments_collection():
    return get_collection("appointments")


def payments_collection():
    return get_collection("payments")


def counters_collection():
    return get_collection("counters")


def next_id(collection_name, field):
    """Return the next auto-incrementing integer id for a collection."""
    counter = counters_collection().find_one_and_update(
        {"_id": field},
        {"$inc": {"seq": 1}},
        upsert=True,
        return_document=True,
    )
    return counter["seq"]


def seed_sample_data():
    """Insert sample records if collections are empty."""
    if services_collection().count_documents({}) == 0:
        services_collection().insert_many([
            {"service_id": 201, "service_name": "Hair Spa", "category": "Spa", "duration": 60, "price": 1200.0, "description": "Deep conditioning hair spa treatment"},
            {"service_id": 202, "service_name": "Classic Haircut", "category": "Hair Cut", "duration": 30, "price": 500.0, "description": "Precision haircut with wash and style"},
            {"service_id": 203, "service_name": "Hair Coloring", "category": "Hair Coloring", "duration": 90, "price": 2500.0, "description": "Global hair color with ammonia-free dye"},
            {"service_id": 204, "service_name": "Glow Facial", "category": "Facial", "duration": 45, "price": 1500.0, "description": "Radiance-boosting gold facial"},
            {"service_id": 205, "service_name": "Aroma Massage", "category": "Massage", "duration": 60, "price": 1800.0, "description": "Full body aromatherapy massage"},
            {"service_id": 206, "service_name": "Manicure", "category": "Manicure", "duration": 40, "price": 700.0, "description": "Nail shaping, cuticle care and polish"},
            {"service_id": 207, "service_name": "Pedicure", "category": "Pedicure", "duration": 50, "price": 900.0, "description": "Spa pedicure with foot scrub and massage"},
            {"service_id": 208, "service_name": "Bridal Styling", "category": "Hair Styling", "duration": 120, "price": 5000.0, "description": "Complete bridal hair and makeup package"},
        ])
        counters_collection().update_one({"_id": "service_id"}, {"$set": {"seq": 208}}, upsert=True)

    if stylists_collection().count_documents({}) == 0:
        stylists_collection().insert_many([
            {"stylist_id": 301, "stylist_name": "Priya Sharma", "specialization": "Hair Styling", "experience": 6, "phone": "9988776655", "availability": "Available"},
            {"stylist_id": 302, "stylist_name": "Arjun Mehta", "specialization": "Hair Cut", "experience": 8, "phone": "9876543211", "availability": "Available"},
            {"stylist_id": 303, "stylist_name": "Neha Verma", "specialization": "Facial", "experience": 5, "phone": "9876543212", "availability": "Busy"},
            {"stylist_id": 304, "stylist_name": "Rohan Kapoor", "specialization": "Massage", "experience": 10, "phone": "9876543213", "availability": "Available"},
            {"stylist_id": 305, "stylist_name": "Anjali Iyer", "specialization": "Hair Coloring", "experience": 7, "phone": "9876543214", "availability": "Leave"},
            {"stylist_id": 306, "stylist_name": "Vikram Rao", "specialization": "Spa", "experience": 9, "phone": "9876543215", "availability": "Available"},
        ])
        counters_collection().update_one({"_id": "stylist_id"}, {"$set": {"seq": 306}}, upsert=True)

    if customers_collection().count_documents({}) == 0:
        customers_collection().insert_one({
            "customer_id": 101,
            "full_name": "Rahul Sharma",
            "email": "rahul@gmail.com",
            "phone": "9876543210",
            "gender": "Male",
            "password": "rahul123",
        })
        counters_collection().update_one({"_id": "customer_id"}, {"$set": {"seq": 101}}, upsert=True)

    if appointments_collection().count_documents({}) == 0:
        appointments_collection().insert_one({
            "appointment_id": 401,
            "customer_name": "Rahul Sharma",
            "stylist_name": "Priya Sharma",
            "service_name": "Hair Spa",
            "appointment_date": "2026-08-20",
            "appointment_time": "11:30",
            "total_amount": 1200.0,
            "appointment_status": "Booked",
        })
        counters_collection().update_one({"_id": "appointment_id"}, {"$set": {"seq": 401}}, upsert=True)

    if payments_collection().count_documents({}) == 0:
        payments_collection().insert_one({
            "payment_id": 501,
            "customer_name": "Rahul Sharma",
            "appointment_id": 401,
            "amount": 1200.0,
            "payment_method": "UPI",
            "payment_status": "Paid",
            "payment_date": "2026-08-20",
        })
        counters_collection().update_one({"_id": "payment_id"}, {"$set": {"seq": 501}}, upsert=True)
