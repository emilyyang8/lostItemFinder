import React from "react";
import { useNavigate } from "react-router-dom";
import "./LandingPage.css";

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="landing-container">
      <h1 className="landing-title fade-in">Lost Item Finder</h1>
      <p className="landing-subtitle fade-in">
        This application takes in historical data about
        lost items and where they're found, along with 
        different factors that affect where they're found. 
        Using inference, it computes the probabilities of locations 
        given the features by computing the 
        likelihood of observing the features conditioned on that location,
        weighted by feature importance,
        and multiplies by the prior probability derived from historical data.
        At the end, input where you actually found it, and our results will get
        more and more accurate!
        <br /> 
        <br />
        <b>TLDR: we will find your item with probability!</b>
      </p>
      <button className="primary-btn fade-in" onClick={() => navigate("/home")}>
        Get Started
      </button>
    </div>
  );
}
