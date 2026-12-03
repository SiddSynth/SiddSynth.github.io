---
title: Smart Waste Classifier
year: 2026
role: Computer Vision / Deep Learning
tags: [Python, TensorFlow, Keras, MobileNetV2, Transfer Learning]
github: https://github.com/SiddSynth/smart-waste-classifier
---

> **Final-year computer vision project** exploring automated waste sorting across six material categories using MobileNetV2 transfer learning.

## The Problem

Automated waste sorting requires lightweight vision models capable of distinguishing recyclable and non-recyclable materials—`cardboard`, `glass`, `metal`, `paper`, `plastic`, and `trash`—under varied lighting and backgrounds.

## My Approach

Start with a pre-trained **MobileNetV2** backbone in TensorFlow/Keras via Google Colab on a Kaggle waste classification dataset, freeze/adapt classification layers, and evaluate training vs. validation curves to understand how well the model generalizes beyond seen examples.

## What I Built & Key Features

- **Six-Class Transfer Learning Pipeline:** Classifies `cardboard`, `glass`, `metal`, `paper`, `plastic`, and `trash` using MobileNetV2.
- **Training & Validation Curve Diagnostics:** Tracked accuracy and loss across epochs to examine model convergence and generalization behavior.
- **Reproducible Colab Workflow:** End-to-end notebook workflow for dataset loading, training, and evaluation.

## Documented Results & Generalization Gap

- **Validation Accuracy:** **~73%** on the validation set.
- **Training Accuracy:** **~99%** on the training split.

Looking honestly at that **~26-point gap between training (~99%) and validation (~73%) accuracy** was the most valuable engineering lesson of the project: the network memorized training-set quirks faster than it learned generalizable material cues (classic overfitting on a relatively small, visually noisy dataset).

## Technical Architecture

- **Model & Framework:** TensorFlow, Keras, MobileNetV2.
- **Environment:** Python, Google Colab, Kaggle dataset pipeline.

## Limitations & Lessons Learned

- High training accuracy means little without validation discipline; closing that gap requires stronger data augmentation, larger and cleaner training samples, progressive fine-tuning of upper MobileNetV2 blocks, and regularization before considering any real-world deployment.
