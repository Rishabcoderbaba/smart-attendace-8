"use client"

import { useEffect, useRef, useState } from "react"
import * as faceapi from "face-api.js"

interface FaceVerificationProps {
  classId: string
  onMatch?: (userId: string, confidence: number) => void
  onError?: (error: string) => void
  threshold?: number
}

export default function FaceVerification({ classId, onMatch, onError, threshold = 0.65 }: FaceVerificationProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [initialized, setInitialized] = useState(false)
  const [isScanning, setIsScanning] = useState(false)
  const [message, setMessage] = useState("")
  const [detectedFace, setDetectedFace] = useState(false)

  useEffect(() => {
    initializeModels()
  }, [])

  const initializeModels = async () => {
    try {
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri("/models"),
        faceapi.nets.faceLandmark68Net.loadFromUri("/models"),
        faceapi.nets.faceRecognitionNet.loadFromUri("/models"),
      ])
      setInitialized(true)
    } catch (error) {
      onError?.("Failed to load face recognition models")
    }
  }

  const startScanning = async () => {
    try {
      setIsScanning(true)
      setMessage("Initializing camera...")

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: "user",
        },
      })

      if (videoRef.current) {
        videoRef.current.srcObject = stream
        videoRef.current.onloadedmetadata = () => {
          detectFaces()
        }
      }
    } catch (error) {
      setMessage("Camera access denied")
      onError?.("Camera access denied")
      setIsScanning(false)
    }
  }

  const detectFaces = async () => {
    if (!isScanning || !videoRef.current) return

    try {
      const detections = await faceapi
        .detectAllFaces(videoRef.current, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks()
        .withFaceDescriptors()

      setDetectedFace(detections.length > 0)

      if (detections.length > 0) {
        setMessage("Face detected. Processing...")

        if (canvasRef.current) {
          const displaySize = {
            width: videoRef.current.videoWidth,
            height: videoRef.current.videoHeight,
          }
          faceapi.matchDimensions(canvasRef.current, displaySize)
          const resizedDetections = faceapi.resizeResults(detections, displaySize)
          const ctx = canvasRef.current.getContext("2d")
          if (ctx) {
            ctx.clearRect(0, 0, displaySize.width, displaySize.height)
            faceapi.draw.drawDetections(canvasRef.current, resizedDetections)
          }
        }

        // Verify against stored embeddings
        const embedding = Array.from(detections[0].descriptor)
        await verifyFace(embedding)
      } else {
        setMessage("No face detected. Please position your face in the center.")
      }

      requestAnimationFrame(detectFaces)
    } catch (error) {
      console.error("Detection error:", error)
    }
  }

  const verifyFace = async (embedding: number[]) => {
    try {
      const token = localStorage.getItem("sb_access_token")
      const response = await fetch("/api/face/verify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ class_id: classId, embedding }),
      })

      const data = await response.json()

      if (data.matches && data.matches.length > 0) {
        const topMatch = data.matches[0]
        if (topMatch.isMatch) {
          setMessage(`Match found: ${topMatch.user.name}`)
          onMatch?.(topMatch.user_id, topMatch.similarity)
        }
      }
    } catch (error) {
      console.error("Verification error:", error)
    }
  }

  const stopScanning = () => {
    setIsScanning(false)
    if (videoRef.current?.srcObject) {
      ;(videoRef.current.srcObject as MediaStream).getTracks().forEach((track) => track.stop())
    }
    setMessage("")
    setDetectedFace(false)
  }

  return (
    <div className="space-y-4">
      <div className="relative bg-black rounded-lg overflow-hidden aspect-video">
        {isScanning ? (
          <>
            <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
            <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
            {detectedFace && (
              <div className="absolute top-4 right-4 bg-success text-white px-3 py-1 rounded text-sm flex items-center gap-2">
                <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                Face Detected
              </div>
            )}
          </>
        ) : (
          <div className="flex items-center justify-center h-full text-text-muted">
            {initialized ? "Click start to begin scanning" : "Loading models..."}
          </div>
        )}
      </div>

      {message && <p className={`text-sm text-center ${detectedFace ? "text-success" : "text-warning"}`}>{message}</p>}

      <div className="flex gap-2">
        {!isScanning ? (
          <button
            onClick={startScanning}
            disabled={!initialized}
            className="flex-1 bg-primary text-white py-2 rounded hover:bg-primary-dark disabled:opacity-50"
          >
            Start Scanning
          </button>
        ) : (
          <button onClick={stopScanning} className="flex-1 bg-error text-white py-2 rounded hover:bg-error/90">
            Stop Scanning
          </button>
        )}
      </div>
    </div>
  )
}
