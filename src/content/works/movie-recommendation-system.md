---
title: Movie Recommendation System
year: 2025
role: Experiment Lab / NLP & Similarity
tags: [Python, Pandas, Scikit-learn, NLP, Content-Based Filtering]
github: https://github.com/SiddSynth/movie-recommendation-system
---

> **A focused content-based recommendation experiment** exploring how overview text and metadata similarity surface related films.

## The Problem

Discovering similar movies without collaborative user-history data requires extracting meaningful signal purely from movie descriptions, genres, and credits metadata.

## My Approach

Combine `movies.csv` and `credits.csv` in Python, vectorize narrative overviews using NLP text features in Scikit-learn, compute pairwise cosine similarity, and return the top 5 closest matches for any selected title.

## What I Built & Key Features

- **Text-Similarity Pipeline:** Processes movie overviews and metadata into similarity vectors.
- **Top-5 Recommendation Lookup:** Returns the five nearest-neighbor titles for a given input movie in Google Colab / Jupyter Notebook.

## Technical Architecture

- **Stack:** Python, Pandas, Scikit-learn, NLP vectorization, Google Colab.

## Limitations & Lessons Learned

- Pure content-based filtering works reliably for cold-start items, but relies heavily on how descriptive the plot overview happens to be and doesn't capture user taste, pacing, or visual tone—which naturally sparked my curiosity toward richer semantic embeddings later on.
