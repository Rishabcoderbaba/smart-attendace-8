"use client"

import { useEffect, useRef, useState } from "react"
import * as faceapi from "face-api.js"

interface FaceCaptureProps {
  onCapture: (embedding: number[]) => void
  isLoading?: boolean
}

export default function FaceCapture({ onCapture, isLoading }: FaceCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [initialized, setInitialized] = useState(false)
  const [faceDetected, setFaceDetected] = useState(false)

  useEffect(() => {
    const initializeModels = async () => {
      try {
        // Load models for face detection and recognition
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri("/models"),
          faceapi.nets.faceLandmark68Net.loadFromUri("/models"),
          faceapi.nets.faceRecognitionNet.loadFromUri("/models"),
          faceapi.nets.faceExpressionNet.loadFromUri("/models"),
        ])

        // Access webcam
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 640 }, height: { ideal: 480 } },
        })

        if (videoRef.current) {
          videoRef.current.srcObject = stream
          setInitialized(true)
        }
      } catch (error) {
        console.error("Error initializing face detection:", error)
      }
    }

    initializeModels()

    return () => {
      if (videoRef.current?.srcObject) {
        ;(videoRef.current.srcObject as MediaStream).getTracks().forEach((track) => track.stop())
      }
    }
  }, [])

  useEffect(() => {
    if (!initialized || !videoRef.current) return

    const detectFace = async () => {
      const video = videoRef.current
      if (!video) return

      try {
        const detections = await faceapi
          .detectAllFaces(video, new faceapi.TinyFaceDetectorOptions())
          .withFaceLandmarks()
          .withFaceExpressions()
          .withFaceDescriptors()

        setFaceDetected(detections.length > 0)

        if (canvasRef.current && detections.length > 0) {
          const displaySize = {
            width: video.videoWidth,
            height: video.videoHeight,
          }

          faceapi.matchDimensions(canvasRef.current, displaySize)
          const resizedDetections = faceapi.resizeResults(detections, displaySize)
          const ctx = canvasRef.current.getContext("2d")
          if (ctx) {
            ctx.clearRect(0, 0, displaySize.width, displaySize.height)
            faceapi.draw.drawDetections(canvasRef.current, resizedDetections)
          }
        }
      } catch (error) {
        console.error("Face detection error:", error)
      }

      requestAnimationFrame(detectFace)
    }

    detectFace()
  }, [initialized])

  const handleCapture = async () => {
    if (!videoRef.current) return

    try {
      const detections = await faceapi
        .detectAllFaces(videoRef.current, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks()
        .withFaceDescriptors()

      if (detections.length === 0) {
        alert("No face detected. Please try again.")
        return
      }

      // Get the first face descriptor (128-dimensional vector)
      const embedding = Array.from(detections[0].descriptor)
      onCapture(embedding)
    } catch (error) {
      console.error("Error capturing face:", error)
      alert("Error capturing face. Please try again.")
    }
  }

  return (
    <div className="space-y-4">
      <div className="relative bg-black rounded-lg overflow-hidden aspect-video">
        <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
        {faceDetected && (
          <div className="absolute top-4 right-4 bg-success text-white px-3 py-1 rounded text-sm">Face detected</div>
        )}
      </div>

      <button
        onClick={handleCapture}
        disabled={!faceDetected || isLoading}
        className="w-full bg-primary text-white py-2 rounded font-medium hover:bg-primary-dark disabled:opacity-50"
      >
        {isLoading ? "Capturing..." : "Capture Face"}
      </button>
    </div>
  )
}
