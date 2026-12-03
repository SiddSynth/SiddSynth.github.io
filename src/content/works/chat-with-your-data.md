---
title: Chat With Your Data
banner: /works/chat-with-your-data/banner.png
year: 2025
role: Experiment Lab / Early RAG Application
tags: [Python, LangChain, ChromaDB, Hugging Face, Streamlit]
github: https://github.com/SiddSynth/RAG-Chatbot-Streamlit
---

> **An early hands-on RAG experiment** built to chat directly with local text documents using open-source embeddings and Streamlit.

## The Problem

General-purpose LLMs don't know private notes or local facts unless you ground them in your own documents—and early tutorials rarely show how refreshing the vector store feels in an interactive app.

## My Approach

Build a minimal full-stack Retrieval-Augmented Generation loop in Python using **LangChain**, **ChromaDB** with FastEmbed local vector embeddings, **Hugging Face Inference API** (`Qwen-2.5-7B-Instruct`), and a responsive **Streamlit** interface with a live database refresh button.

## What I Built & Key Features

- **Custom Text Ingestion:** Loads and chunks local text data (`facts.txt`) into ChromaDB.
- **Live "Refresh Database" Control:** Rebuilds and updates the vector store (`reset_database.py`) directly from the UI without restarting the app.
- **Open-Source LLM Q&A:** Retrieves grounded context chunks and generates responses via Hugging Face's inference endpoint.

## Technical Architecture

- **Frontend:** Streamlit (`6_streamlit_app.py`).
- **Retrieval & LLM:** Python, LangChain, ChromaDB, FastEmbed, Hugging Face Inference API.

## Limitations & Lessons Learned

- This early build taught me the baseline mechanics of chunking, embedding drift, and retrieval quality—lessons that directly led to the hybrid BM25 + vector + metadata-filtering architecture in my later Agentic RAG Financial Analyst project.
