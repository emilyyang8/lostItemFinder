import React, { useState } from "react";
import "./HomePage.css";

export default function HomePage() {
  const initialFormData = {
    item: "",
    day_of_week: "",
    time_of_day: "",
    activity: "",
    room_state: "",
    in_rush: ""
  };

  const [formData, setFormData] = useState(initialFormData);
  const [results, setResults] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePredict = async () => {
    try {
      const response = await fetch("http://127.0.0.1:5000/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });
      const data = await response.json();
      setResults(data);
    } catch (err) {
      console.error(err);
      alert("Error calling API");
    }
  };

  const handleSubmit = async () => {
    const trueLocation = document.getElementById("trueLocation").value.trim();
    if (!trueLocation) {
      alert("Please enter the actual location before submitting.");
      return;
    }
    try {
      await fetch("http://127.0.0.1:5000/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, location: trueLocation })
      });
      alert("Data submitted!");
    } catch (err) {
      console.error(err);
      alert("Error submitting data.");
    }
  };

  const handleNewSearch = () => {
    setFormData(initialFormData);
    setResults(null);
  };

  return (
    <div className="container">
      <h1 className="title">Lost Item Finder</h1>

      <div className="form-container">
        <input
          placeholder="Item"
          name="item"
          value={formData.item}
          onChange={handleChange}
        />
        <input
          placeholder="Day of week"
          name="day_of_week"
          value={formData.day_of_week}
          onChange={handleChange}
        />
        <select
          name="time_of_day"
          value={formData.time_of_day}
          onChange={handleChange}
          className={formData.time_of_day === "" ? "placeholder" : ""}
        >
          <option value="" disabled>Time of Day</option>
          <option value="morning">Morning</option>
          <option value="afternoon">Afternoon</option>
          <option value="evening">Evening</option>
          <option value="night">Night</option>
        </select>
        <input
          placeholder="Recent activity"
          name="activity"
          value={formData.activity}
          onChange={handleChange}
        />
        <select
          name="room_state"
          value={formData.room_state}
          onChange={handleChange}
          className={formData.room_state === "" ? "placeholder" : ""}
        >
          <option value="" disabled>Room State</option>
          <option value="clean">Clean</option>
          <option value="messy">Messy</option>
        </select>
        <select
          name="in_rush"
          value={formData.in_rush}
          onChange={handleChange}
          className={formData.in_rush === "" ? "placeholder" : ""}
        >
          <option value="" disabled>In Rush?</option>
          <option value="yes">Yes</option>
          <option value="no">No</option>
        </select>

        <button className="primary-btn" onClick={handlePredict}>
          Find Locations
        </button>
      </div>

      {results && (
        <div className="results-container">
          <h2>Top Suggested Locations:</h2>
          <ul className="top-list">
            {results.top_3.map((loc, idx) => (
              <li key={idx}>{loc}</li>
            ))}
          </ul>

          <h3>Submit Actual Location:</h3>
          <input
            placeholder="True location"
            id="trueLocation"
            className="text-input"
          />
          <button className="secondary-btn" onClick={handleSubmit}>
            Submit
          </button>

          {results.all_probs && (
            <>
              <h3>Some Location Probabilities:</h3>
              <ul className="probabilities-list">
                {Object.entries(results.all_probs)
                    .sort((a, b) => b[1] - a[1])
                    .map(([loc, prob]) => (
                    <li key={loc}>
                        {loc}: {(prob * 100).toFixed(2)}%
                    </li>
                ))}
              </ul>
            </>
          )}

          <div className="new-search">
            <button className="secondary-btn" onClick={handleNewSearch}>
                Find Another Item!
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
