import React, { useRef, useState } from "react";
import jsQR from "jsqr";

function QRCodeScanner() {
  const videoRef = useRef(null);
  const [result, setResult] = useState("");
  const [scanning, setScanning] = useState(false);

  async function startScan() {
    setResult("");
    setScanning(true);
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
    if (videoRef.current) videoRef.current.srcObject = stream;
    requestAnimationFrame(tick);
  }

  function stopScan() {
    setScanning(false);
    if (videoRef.current && videoRef.current.srcObject) {
      let tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach(track => track.stop());
    }
  }

  function tick() {
    if (!scanning) return;
    const video = videoRef.current;
    if (video && video.readyState === 4) {
      let canvas = document.createElement("canvas");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      let ctx = canvas.getContext("2d");
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      let imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      let code = jsQR(imageData.data, canvas.width, canvas.height);
      if (code) {
        setResult(code.data);
        stopScan();
        return;
      }
    }
    requestAnimationFrame(tick);
  }

  return (
    <div style={{ margin: 40 }}>
      <h1>QR Code Scanner</h1>
      <button onClick={startScan} disabled={scanning}>Start Scan</button>
      <button onClick={stopScan} disabled={!scanning}>Stop</button>
      <div>
        <video ref={videoRef} style={{ width: 320, height: 240 }} autoPlay />
      </div>
      <div>
        <b>Result:</b> {result}
      </div>
      <div>
        <small>Camera will be used to scan QR code.</small>
      </div>
    </div>
  );
}

export default QRCodeScanner;