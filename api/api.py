from flask import Flask, request, jsonify
from flask_cors import CORS
import csv

app = Flask(__name__)
CORS(app)

#code is the same as when run in the terminal except features as passed in from frontend
FEATURE_WEIGHTS = {
    "item": 1.0,
    "day_of_week": 1.0,
    "time_of_day": 1.0,
    "activity": 3.0,
    "room_state": 1.0,
    "in_rush": 1.0
}
CSV_PATH = "/Users/emilyyang/Documents/lost_items_finder/data/lost_items.csv"
def load_data(path=CSV_PATH):
    data = []
    with open(path, newline="") as f:
        reader = csv.DictReader(f)
        for row in reader:
            clean_row = {k: v.strip().lower() for k, v in row.items()}
            data.append(clean_row)
    return data

def compute_priors(data):
    priors = {}
    total = len(data)
    loc_counts = {}
    for row in data:
        loc = row["location"]
        loc_counts[loc] = loc_counts.get(loc, 0) + 1
    for loc, count in loc_counts.items():
        priors[loc] = count / total
    return priors

def calc_likelihood(features, location, data):
    loc_rows = [row for row in data if row["location"] == location]
    if not loc_rows:
        return 0.0
    total_score = 0.0
    max_score = sum(FEATURE_WEIGHTS[key] for key in features)
    for row in loc_rows:
        score = 0.0
        for key, value in features.items():
            if row[key] == value:
                score += FEATURE_WEIGHTS[key]
        total_score += (score / max_score)
    return total_score / len(loc_rows)

def normalize(prob_dict):
    total = sum(prob_dict.values())
    if total == 0:
        n = len(prob_dict)
        for k in prob_dict:
            prob_dict[k] = 1.0 / n
        return prob_dict
    for k in prob_dict:
        prob_dict[k] /= total
    return prob_dict

def inference(features):
    data = load_data()
    locations = sorted({row["location"] for row in data})
    priors = compute_priors(data)
    L = {}
    for loc in locations:
        likelihood = calc_likelihood(features, loc, data)
        L[loc] = likelihood * priors[loc]
    normalize(L)
    return L

@app.route("/predict", methods=["POST"])
def predict():
    features = request.json
    posterior = inference(features)
    #sorted results
    sorted_results = sorted(posterior.items(), key=lambda x: x[1], reverse=True)
    top_3 = [loc for loc, prob in sorted_results[:3]]

    return jsonify({
        "top_3": top_3,
        "all_probs": posterior
    })

@app.route("/submit", methods=["POST"])
def submit():
    row = request.json
    fieldnames = ["item", "day_of_week", "time_of_day", "activity", "room_state", "in_rush", "location"]
    with open(CSV_PATH, "a", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writerow(row)
    return jsonify({"status": "success"})

if __name__ == "__main__":
    app.run(port=5000, debug=True)
