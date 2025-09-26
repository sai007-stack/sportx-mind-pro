import { useRef, useEffect, useState } from "react";
import * as tf from "@tensorflow/tfjs";
import * as faceDetection from "@tensorflow-models/face-detection";

export interface DetectionStatus {
  faceDetected: boolean;
  sportsActivity: boolean;
  isAnalyzing: boolean;
  error?: string;
}

export const useFaceDetection = () => {
  const [detector, setDetector] = useState<faceDetection.FaceDetector | null>(null);
  const [isModelLoaded, setIsModelLoaded] = useState(false);
  const detectionIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const loadModel = async () => {
      try {
        // Initialize TensorFlow.js backend
        await tf.ready();
        
        // Load the MediaPipe face detection model
        const model = faceDetection.SupportedModels.MediaPipeFaceDetector;
        const detectorConfig: faceDetection.MediaPipeFaceDetectorMediaPipeModelConfig = {
          runtime: 'mediapipe',
          solutionPath: 'https://cdn.jsdelivr.net/npm/@mediapipe/face_detection',
          modelType: 'short'
        };
        
        const faceDetector = await faceDetection.createDetector(model, detectorConfig);
        setDetector(faceDetector);
        setIsModelLoaded(true);
      } catch (error) {
        console.error('Failed to load face detection model:', error);
      }
    };

    loadModel();
  }, []);

  const analyzeVideoFrame = async (
    video: HTMLVideoElement,
    onDetection: (status: DetectionStatus) => void
  ) => {
    if (!detector || !isModelLoaded || !video.videoWidth || !video.videoHeight) {
      return;
    }

    try {
      // Create canvas for frame analysis
      if (!canvasRef.current) {
        canvasRef.current = document.createElement('canvas');
      }
      
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      
      if (!ctx) return;

      // Draw current video frame to canvas
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      // Detect faces in the frame
      const faces = await detector.estimateFaces(canvas);
      
      // Analyze frame for sports activity
      const sportsActivity = detectSportsActivity(ctx, canvas.width, canvas.height, faces);
      
      onDetection({
        faceDetected: faces.length > 0,
        sportsActivity,
        isAnalyzing: true
      });
      
    } catch (error) {
      console.error('Error analyzing video frame:', error);
      onDetection({
        faceDetected: false,
        sportsActivity: false,
        isAnalyzing: false,
        error: 'Detection analysis failed'
      });
    }
  };

  const detectSportsActivity = (
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    faces: faceDetection.Face[]
  ): boolean => {
    // Simple heuristic to detect sports activity
    // This is a basic implementation - could be enhanced with more sophisticated ML models
    
    if (faces.length === 0) return true; // No face = likely sports activity
    
    // If face detected, check if it covers most of the frame (close-up face only)
    const face = faces[0];
    const box = face.box;
    
    // Calculate face area relative to frame
    const faceArea = (box.width * box.height) / (width * height);
    
    // If face takes up more than 25% of the frame, likely just a close-up face shot
    if (faceArea > 0.25) {
      return false; // Only face visible, no sports activity
    }
    
    // Additional checks for movement/sports indicators
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;
    
    // Simple edge detection to check for activity/movement
    let edgeCount = 0;
    const threshold = 50;
    
    for (let i = 0; i < data.length; i += 4) {
      if (i + 4 < data.length) {
        const diff = Math.abs(data[i] - data[i + 4]) + 
                    Math.abs(data[i + 1] - data[i + 5]) + 
                    Math.abs(data[i + 2] - data[i + 6]);
        if (diff > threshold) edgeCount++;
      }
    }
    
    // If there's significant edge activity, consider it sports activity
    const edgeRatio = edgeCount / (data.length / 4);
    return edgeRatio > 0.1; // Threshold for sports activity detection
  };

  const startDetection = (
    video: HTMLVideoElement,
    onDetection: (status: DetectionStatus) => void,
    interval: number = 1000
  ) => {
    if (detectionIntervalRef.current) {
      clearInterval(detectionIntervalRef.current);
    }

    detectionIntervalRef.current = setInterval(() => {
      analyzeVideoFrame(video, onDetection);
    }, interval);
  };

  const stopDetection = () => {
    if (detectionIntervalRef.current) {
      clearInterval(detectionIntervalRef.current);
      detectionIntervalRef.current = null;
    }
  };

  return {
    isModelLoaded,
    startDetection,
    stopDetection,
    analyzeVideoFrame
  };
};