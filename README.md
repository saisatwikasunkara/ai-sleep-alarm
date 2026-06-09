# 🌸 Sleep Alarm AI

Sleep Alarm AI is a browser-based drowsiness detection system that uses MediaPipe Face Landmarker and Eye Aspect Ratio (EAR) analysis to monitor eye closure in real time.

When the user's eyes remain closed for a specified duration, the application triggers a visual and audio alarm to help maintain focus while studying or working.

---

## ✨ Features

* Real-time webcam monitoring
* AI-powered face landmark detection
* 478-point facial tracking using MediaPipe
* Eye Aspect Ratio (EAR) calculation
* Drowsiness detection
* Wake-up alarm system
* Focus / Drowsy / Wake Up status badges
* Modern pink-themed user interface
* Fully browser-based (no backend required)

---

## 🛠 Technologies Used

* HTML5
* CSS3
* JavaScript (ES6)
* MediaPipe Tasks Vision
* Canvas API
* WebRTC Camera Access

---

## 🚀 How It Works

1. The browser accesses the webcam.
2. MediaPipe detects facial landmarks in real time.
3. Eye landmarks are extracted from both eyes.
4. Eye Aspect Ratio (EAR) is calculated.
5. If the EAR falls below the threshold:
* User enters Drowsy state.
6. If eyes remain closed for 3 seconds:
   * Wake Up alert appears.
   * Alarm sound plays.

---
## 🎯 Status Indicators

| Status        | Meaning                                  |
| ------------- | ---------------------------------------- |
| 🟢 Focus Mode | Eyes open and attentive                  |
| 🟠 Drowsy     | Eyes closing or prolonged blink detected |
| 🔴 Wake Up!   | Eyes closed beyond threshold duration    |

---

## 🌐 Live Demo

link - https://ai-sleep-alarm.onrender.com
---

## 👩‍💻 Author

Satwika Sunkara

Built as a Computer Vision and Web Development project using MediaPipe and JavaScript.

---

This project is open source.
Build Using AI Tools. 
