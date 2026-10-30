from pymongo import MongoClient

URI = "mongodb://localhost:27017/"
DB = "medicine"
COLLECTION = "medicine"

INSULIN = {
    "name": "INSULIN",
    "synonyms": "; ".join([
        "Insulin", "Humalog", "Novolog", "Lantus", "Levemir", "Tresiba", "Humulin", "Novolin",
        "Insulin lispro", "Insulin aspart", "Insulin glargine", "Insulin detemir", "Insulin degludec",
    ]),
    "withdrawn": False,
}


def main() -> None:
    with MongoClient(URI) as client:
        collection = client[DB][COLLECTION]
        result = collection.replace_one({"name": INSULIN["name"]}, INSULIN, upsert=True)
        action = "Inserted" if result.upserted_id else "Updated"
        print(f"{action} {INSULIN['name']} in {DB}.{COLLECTION}")


if __name__ == "__main__":
    main()
