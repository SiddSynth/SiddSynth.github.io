---
title: Superstore Analytics
banner: /works/superstore-analytics/banner.png
year: 2025
role: Data Analytics / Predictive Intelligence
tags: [Python, Pandas, Scikit-learn, Prophet, Power BI, OpenAI API]
github: https://github.com/SiddSynth/Superstore-Analytics-Project
---

> **Revenue looks great until you start asking about profit.** An end-to-end retail analytics workflow combining regression modeling, Prophet time-series forecasting, Power BI dashboards, and GPT-assisted executive summaries.

## The Problem

High top-line sales often mask profit leaks hidden inside regional discounting strategies. Looking at aggregate revenue alone misses where margin is quietly draining away.

## My Approach

Analyze state- and category-level profitability in Python, test regression and time-series forecasting models to understand seasonal trends, visualize interactive drill-downs in Power BI, and pair the findings with concise AI-generated executive takeaways.

## What I Built & Key Features

- **Profitability & Discount Investigation:** Surfaced a **Texas market loss of approximately $25,729** driven by aggressive discounting despite strong sales volume, while identifying **Technology** as the top revenue driver.
- **Regression & Time-Series Modeling:** Compared Linear Regression against a Random Forest Regressor (`RMSE $677`) and trained Facebook Prophet to model weekly seasonality and a 365-day trend (averaging ~$917/day over the 30-day horizon).
- **Interactive Power BI Dashboards + AI Insights Page:** Built multi-page Power BI views integrating model outputs and OpenAI API executive summaries.

![AI Insights Dashboard Page](/works/superstore-analytics/dashboard2.png)

## Technical Architecture

- **Analytics & ML:** Python, Pandas, NumPy, Scikit-learn, Prophet, Matplotlib, Seaborn.
- **BI & Summary Layer:** Power BI (`Superstore.pbix`) and OpenAI API.

## Limitations & Lessons Learned

- Static historical retail datasets are great for practicing margin diagnostics and seasonality modeling, though real-world pricing changes would also need causal/elasticity testing before altering discount policies.
- The clearest takeaway: revenue dashboards without unit-margin breakdowns can mislead decision-makers fast.
