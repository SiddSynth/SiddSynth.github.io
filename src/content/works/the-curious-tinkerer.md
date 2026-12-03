---
title: The Curious Tinkerer
year: 2026
role: Experiment Lab / 2.5D WebGL Character Architecture
tags: [React, TypeScript, Three.js, GLSL, GSAP, Framer Motion]
---

> **This very website.** An experiment in building a living, expressive character experience from a constrained set of static illustrations—without sacrificing the original artwork's quality.

## The Problem

Conventional automated image-to-3D pipelines either flattened the stylized Pixar-inspired shading of my original illustration or introduced uncanny geometry artifacts around the glasses, hair strands, and face stickers.

## My Approach

Instead of forcing a low-fidelity 3D mesh, I built a **layered 2.5D WebGL shader rig** from three static poses (`front`, `blink`, and `left-60°` evaluated for alignment):
- **Reconstructed Eye Sockets & Original Irises:** Cleanly separated the sclera and extracted the original irises so pupils track the cursor behind the preserved clear glasses rims with recessed eye parallax and dynamic corneal catchlights.
- **Real Aligned Eyelid Sweeps:** Extracted only the closed-eyelid regions from the pixel-aligned blink asset for seamless blinking without switching the whole image or causing double-face ghosting.
- **C1-Smooth Depth Relief & Neck Separation:** Sculpted continuous depth maps for the head and torso alongside an extended neck layer behind the jawline, paired with chest breathing and subtle head-follow kinematics.
- **Honest Constraint Handling:** Evaluated the 60° side pose quantitatively (`~300–350px` non-rigid occlusion displacement with no intermediate angles) and intentionally kept perspective turns within clean 2.5D bounds rather than introducing ghosted morphs.

## Technical Architecture & Attribution

- **Stack:** Vite, React, TypeScript, Three.js (`@react-three/fiber`), custom GLSL fragment/vertex shaders, GSAP blink timelines, Zustand, Framer Motion, and `react-markdown`.
- **Open-Source Architecture Inspiration:** Scroll-linked focus points, timeline pacing, pinned horizontal gallery, and markdown project architecture are adapted under the MIT License from Sen Zheng's [sen-3d-resume](https://github.com/dayinji/sen-3d-resume) (replacing the GLB/Blender camera system with our custom 2.5D shader rig and removing all original author personal assets).

## Limitations & Lessons Learned

- **Not a Full 3D Rig:** Because the foundation relies on static 2D illustrations rather than a rigged 3D mesh, extreme head rotations (>10–12°) and full lip-sync speech remain intentionally out of scope.
- **Key Takeaway:** Knowing what *not* to fake—and pairing honest shader craft with restrained motion—makes a constrained 2.5D character feel far more alive than an uncanny 3D conversion.
