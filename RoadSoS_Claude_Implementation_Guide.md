# RoadSoS Feature Implementation Guide

## Core Rule
- Use existing Expo Router architecture
- Do not create duplicate folders
- Do not restructure project
- Use TypeScript only
- Use Zustand only
- Keep Android-first optimization
- Maintain panic-friendly UI

---

# 1. Nearby Emergency Search

## Goal
Fetch nearby:
- hospitals
- trauma centres
- ambulances
- police stations
- blood banks
- towing services
- pharmacies

## Flow
1. Request location permission
2. Fetch live GPS
3. Call Overpass API
4. Use Google Places fallback
5. Cache results locally
6. Display emergency cards
7. Add call + directions buttons

## Requirements
- Timeout handling
- Retry handling
- Infinite loading prevention
- Offline fallback
- Cache nearby results
- Distance sorting
- Minimum 20 results

---

# 2. Smart Hospital Classification

## Goal
Separate hospitals into:
- Immediate First Aid
- Advanced Treatment

## First Aid Nearby
- clinics
- trauma centres
- urgent care
- emergency hospitals

## Advanced Treatment
- ICU hospitals
- medical colleges
- multi-speciality hospitals

## Card Structure
- hospital name
- distance
- ETA
- trauma support
- open status
- call button
- directions button

---

# 3. SOS Emergency System

## Goal
Allow fast emergency triggering.

## Flow
1. Press SOS
2. Start 5-second countdown
3. Allow cancel
4. Trigger emergency sharing
5. Send live location
6. Open emergency dashboard

## Requirements
- vibration
- animations
- offline fallback
- SMS support
- WhatsApp sharing

---

# 4. AutoSOS Crash Detection

## Goal
Automatically detect possible accidents.

## Detection Inputs
- accelerometer spike
- loud sound spike
- sudden stop
- inactivity

## Flow
1. Detect suspicious event
2. Show popup:
   "Are you okay?"
3. Start 60-second countdown
4. No response:
   trigger SOS automatically

## Requirements
- false positive prevention
- confidence scoring
- voice cancellation
- emergency alarm

---

# 5. Offline Emergency Mode

## Goal
Keep critical emergency features working offline.

## Offline Features
- cached hospitals
- cached emergency numbers
- offline first-aid guides
- pending SOS queue

## Requirements
- AsyncStorage
- offline banner
- auto-sync on reconnect

---

# 6. AI Emergency Assistant

## Goal
Provide emergency guidance using Gemini AI.

## Features
- conversational AI
- emergency prompts
- voice response
- quick actions

## Prompt Examples
- CPR guidance
- bleeding control
- fracture support
- unconscious patient

---

# 7. AI Injury Scan

## Goal
Analyze injuries using camera image.

## Flow
1. Capture image
2. Send to Gemini Vision
3. Detect possible injuries
4. Estimate severity
5. Recommend hospital type

## Requirements
- Expo Camera
- Gemini Vision API
- disclaimer message

---

# 8. Voice SOS

## Trigger Words
- help
- emergency
- save me
- madad
- bachao

## Requirements
- speech recognition
- voice confirmation
- Android optimization

---

# 9. Nearby Maps

## Goal
Visualize nearby emergency services.

## Requirements
- react-native-maps
- hospital markers
- police markers
- route directions
- live user location

---

# Development Priority

1. Fix nearby retrieval
2. Add timeout + retry
3. Add hospital classification
4. Add offline cache
5. Add SOS sharing
6. Add maps
7. Integrate Gemini AI
8. Add voice support
9. Add AI injury scan
10. Add AutoSOS
11. Polish UI
12. Final APK build
