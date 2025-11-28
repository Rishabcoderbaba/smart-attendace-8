"use client"

import { useEffect, useRef, useState } from "react"
import DashboardLayout from "@/components/layout/dashboard-layout"
import * as faceapi from "face-api.js"

interface FaceMatch {
  user_id: string
  user: { id: string; name: string; email: string }
  similarity: number
  isMatch: boolean
}

export default function FaceRecognitionPage() {
  const [selectedClass, setSelectedClass] = useState("")
  const [sessionActive, setSessionActive] = useState(false)
  const [matches, setMatches] = useState<FaceMatch[]>([])
  const [lastMatch, setLastMatch] = useState<FaceMatch | null>(null)
  const [markedStudents, setMarkedStudents] = useState<Set<string>>(new Set())
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [initialized, setInitialized] = useState(false)

  useEffect(() => {
    if (!sessionActive) return

    const initializeModels = async () => {
      try {
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri("/models"),
          faceapi.nets.faceLandmark68Net.loadFromUri("/models"),
          faceapi.nets.faceRecognitionNet.loadFromUri("/models"),
        ])

        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 640 }, height: { ideal: 480 } },
        })

        if (videoRef.current) {
          videoRef.current.srcObject = stream
          setInitialized(true)
        }
      } catch (error) {
        console.error("Error initializing:", error)
      }
    }

    initializeModels()

    return () => {
      if (videoRef.current?.srcObject) {
        ;(videoRef.current.srcObject as MediaStream).getTracks().forEach((track) => track.stop())
      }
    }
  }, [sessionActive])

  useEffect(() => {
    if (!initialized || !videoRef.current) return

    const detectAndMatch = async () => {
      const video = videoRef.current
      if (!video) return

      try {
        const detections = await faceapi
          .detectAllFaces(video, new faceapi.TinyFaceDetectorOptions())
          .withFaceLandmarks()
          .withFaceDescriptors()

        if (detections.length > 0 && selectedClass) {
          const embedding = Array.from(detections[0].descriptor)

          const response = await fetch("/api/face/verify", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${localStorage.getItem("sb_access_token")}`,
            },
            body: JSON.stringify({ class_id: selectedClass, embedding }),
          })

          const data = await response.json()
          setMatches(data.matches || [])

          if (data.matches && data.matches.length > 0) {
            const topMatch = data.matches[0]
            if (!markedStudents.has(topMatch.user_id)) {
              setLastMatch(topMatch)
              markAttendance(topMatch.user_id)
            }
          }
        }

        if (canvasRef.current) {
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
        console.error("Detection error:", error)
      }

      requestAnimationFrame(detectAndMatch)
    }

    detectAndMatch()
  }, [initialized, selectedClass, markedStudents])

  const markAttendance = async (userId: string) => {
    try {
      const token = localStorage.getItem("sb_access_token")
      await fetch("/api/attendance", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          user_id: userId,
          class_id: selectedClass,
          attendance_date: new Date().toISOString().split("T")[0],
          status: "present",
        }),
      })

      setMarkedStudents((prev) => new Set(prev).add(userId))
    } catch (error) {
      console.error("Error marking attendance:", error)
    }
  }

  return (
    <DashboardLayout userRole="teacher">
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Face Recognition Attendance</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Control Panel */}
          <div className="bg-background rounded-lg border border-border p-6">
            <h2 className="text-xl font-bold mb-4">Session Control</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Select Class</label>
                <select
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                  disabled={sessionActive}
                  className="w-full"
                >
                  <option value="">Choose a class...</option>
                  <option value="class1">Class 10-A</option>
                  <option value="class2">Class 10-B</option>
                </select>
              </div>

              <button
                onClick={() => setSessionActive(!sessionActive)}
                disabled={!selectedClass}
                className={`w-full py-2 rounded font-medium text-white transition-colors ${
                  sessionActive ? "bg-error hover:bg-error/90" : "bg-success hover:bg-success/90 disabled:opacity-50"
                }`}
              >
                {sessionActive ? "End Session" : "Start Session"}
              </button>

              <div className="bg-surface p-3 rounded">
                <p className="text-sm text-text-muted mb-1">Marked Students</p>
                <p className="text-2xl font-bold text-primary">{markedStudents.size}</p>
              </div>
            </div>
          </div>

          {/* Video Feed */}
          <div className="lg:col-span-2">
            {sessionActive ? (
              <div className="bg-black rounded-lg overflow-hidden aspect-video relative">
                <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

                {lastMatch && (
                  <div className="absolute bottom-4 right-4 bg-success text-white px-4 py-2 rounded">
                    <p className="font-bold">{lastMatch.user.name}</p>
                    <p className="text-sm">Marked Present</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-surface rounded-lg aspect-video flex items-center justify-center border-2 border-dashed border-border">
                <p className="text-text-muted">Select a class and start session to begin</p>
              </div>
            )}
          </div>
        </div>

        {/* Matched Students */}
        {sessionActive && (
          <div className="bg-background rounded-lg border border-border p-6">
            <h2 className="text-xl font-bold mb-4">Recognized Faces</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              {matches.slice(0, 5).map((match) => (
                <div
                  key={match.user_id}
                  className={`p-3 rounded border ${
                    markedStudents.has(match.user_id) ? "bg-success/10 border-success" : "bg-warning/10 border-warning"
                  }`}
                >
                  <p className="font-medium text-sm">{match.user.name}</p>
                  <p className="text-xs text-text-muted mb-2">{match.user.email}</p>
                  <p className="text-xs">Confidence: {(match.similarity * 100).toFixed(1)}%</p>
                  {markedStudents.has(match.user_id) && <p className="text-xs text-success mt-1">✓ Present</p>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
