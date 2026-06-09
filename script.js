import {
  FaceLandmarker,
  FilesetResolver
} from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14";

const webcam = document.getElementById("webcam");
const canvas = document.getElementById("overlay");
const ctx = canvas.getContext("2d");
const statusText = document.getElementById("status");
const badge = document.getElementById("badge");

const alarm = new Audio("alarm.mp3");
alarm.loop = true;

let faceLandmarker;
let lastVideoTime = -1;

let alarmPlaying = false;
let eyesClosedStart = null;

const EAR_THRESHOLD = 0.25;
const CLOSED_TIME_REQUIRED = 3000;

const LEFT_EYE = {
  p1: 33,
  p2: 160,
  p3: 158,
  p4: 133,
  p5: 153,
  p6: 144
};

const RIGHT_EYE = {
  p1: 362,
  p2: 385,
  p3: 387,
  p4: 263,
  p5: 373,
  p6: 380
};

async function initialize() {

  const stream = await navigator.mediaDevices.getUserMedia({
    video: true
  });

  webcam.srcObject = stream;

  webcam.addEventListener("loadeddata", async () => {

    canvas.width = webcam.videoWidth;
    canvas.height = webcam.videoHeight;

    statusText.textContent = "Loading Face AI...";

    const vision = await FilesetResolver.forVisionTasks(
      "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
    );

    faceLandmarker =
      await FaceLandmarker.createFromOptions(
        vision,
        {
          baseOptions: {
            modelAssetPath:
              "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task"
          },
          runningMode: "VIDEO",
          numFaces: 1
        }
      );

    statusText.textContent = "Ready";
    requestAnimationFrame(predict);
  });
}

function distance(a, b) {

  const dx = a.x - b.x;
  const dy = a.y - b.y;

  return Math.sqrt(dx * dx + dy * dy);
}

function calculateEAR(landmarks, eye) {

  const p1 = landmarks[eye.p1];
  const p2 = landmarks[eye.p2];
  const p3 = landmarks[eye.p3];
  const p4 = landmarks[eye.p4];
  const p5 = landmarks[eye.p5];
  const p6 = landmarks[eye.p6];

  const vertical1 = distance(p2, p6);
  const vertical2 = distance(p3, p5);

  const horizontal = distance(p1, p4);

  return (
    (vertical1 + vertical2) /
    (2 * horizontal)
  );
}

function playAlarm() {

  if (!alarmPlaying) {

    alarm.play();
    alarmPlaying = true;
  }
}

function stopAlarm() {

  if (alarmPlaying) {

    alarm.pause();
    alarm.currentTime = 0;
    alarmPlaying = false;
  }
}

function predict() {

  if (webcam.currentTime !== lastVideoTime) {

    lastVideoTime = webcam.currentTime;

    const results =
      faceLandmarker.detectForVideo(
        webcam,
        performance.now()
      );

    drawLandmarks(results);
  }

  requestAnimationFrame(predict);
}

function drawLandmarks(results) {

  ctx.clearRect(
    0,
    0,
    canvas.width,
    canvas.height
  );

  if (!results.faceLandmarks.length) {

    statusText.textContent =
      "👤 No Person Detected";

    badge.className = "badge drowsy";
    badge.textContent = "👤 No Person";

    eyesClosedStart = null;
    stopAlarm();

    return;
  }

  const landmarks =
    results.faceLandmarks[0];

  landmarks.forEach((point) => {

    const x =
      point.x * canvas.width;

    const y =
      point.y * canvas.height;

    ctx.beginPath();

    ctx.arc(
      x,
      y,
      2,
      0,
      Math.PI * 2
    );

    ctx.fillStyle = "lime";
    ctx.fill();
  });

  const leftEAR =
    calculateEAR(
      landmarks,
      LEFT_EYE
    );

  const rightEAR =
    calculateEAR(
      landmarks,
      RIGHT_EYE
    );

  const ear =
    (leftEAR + rightEAR) / 2;

  let status = "🟢 Focus Mode";

  if (ear < EAR_THRESHOLD) {

    if (eyesClosedStart === null) {
      eyesClosedStart = Date.now();
    }

    const elapsed =
      Date.now() - eyesClosedStart;

    const seconds =
      (elapsed / 1000).toFixed(1);

    if (elapsed >= CLOSED_TIME_REQUIRED) {

      status = "🔴 Wake Up!";

      badge.className = "badge alert";
      badge.textContent =
        "🔴 Wake Up!";

      playAlarm();

    ctx.fillStyle = "rgba(255, 0, 0, 0.7)";
    ctx.fillRect(
    0,
    0,
    canvas.width,
    canvas.height
    );

    ctx.font = "bold 90px Arial";
    ctx.fillStyle = "white";

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.fillText(
    "WAKE UP!",
    canvas.width / 2,
    canvas.height / 2
    );

    ctx.shadowBlur = 0;

    } else {

      status =
        `🟠 Drowsy (${seconds}s)`;

      badge.className = "badge drowsy";
      badge.textContent =
        `🟠 Drowsy (${seconds}s)`;
    }

  } else {

    eyesClosedStart = null;

    stopAlarm();

    status = "🟢 Focus Mode";

    badge.className = "badge focus";
    badge.textContent =
      "🟢 Focus Mode";
  }

  statusText.textContent = status;

  ctx.font = "28px Arial";

  ctx.fillStyle = "white";
  ctx.shadowColor = "black";
  ctx.shadowBlur = 10;

  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  
  ctx.fillText(
    `EAR: ${ear.toFixed(3)}`,
    20,
    40
  );

  ctx.fillText(
    `L: ${leftEAR.toFixed(3)}`,
    20,
    80
  );

  ctx.fillText(
    `R: ${rightEAR.toFixed(3)}`,
    20,
    120
  );

  ctx.shadowBlur = 0;
}

initialize();