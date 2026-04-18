import React, { useEffect, useRef, useState } from 'react';
import * as tf from '@tensorflow/tfjs';
import * as facemesh from '@tensorflow-models/facemesh';
import * as posenet from '@tensorflow-models/posenet';

/**
 * Computer Vision Manager for Exam Cheating Detection
 * Uses TensorFlow.js with FaceMesh and PoseNet models
 * Detects: multiple faces, no face, unusual head pose, person leaving frame
 */
class ComputerVisionManager {
  constructor() {
    this.webcamRef = null;
    this.canvasRef = null;
    this.facemeshModel = null;
    this.posenetModel = null;
    this.isRunning = false;
    this.detectionCallbacks = [];
    this.previousFaceCount = 0;
    this.noFaceCounter = 0;
    this.noFaceThreshold = 30; // 30 frames without face = alert
    this.lastAlertTime = 0;
    this.alertCooldown = 5000; // 5 seconds between alerts
  }

  /**
   * Initialize computer vision models
   */
  async initialize(videoElement, canvasElement) {
    try {
      this.webcamRef = videoElement;
      this.canvasRef = canvasElement;

      // Load TensorFlow.js models
      console.log('Loading TensorFlow models...');
      await tf.ready();
      console.log('TensorFlow ready');
      
      this.facemeshModel = await facemesh.load();
      console.log('FaceMesh model loaded');
      
      this.posenetModel = await posenet.load({
        architecture: 'MobileNetV1',
        outputStride: 16,
        inputResolution: { width: 500, height: 500 },
        multiplier: 0.75,
      });
      console.log('PoseNet model loaded');

      return true;
    } catch (error) {
      console.error('Failed to initialize computer vision:', error);
      throw error;
    }
  }

  /**
   * Start continuous monitoring
   */
  startMonitoring() {
    this.isRunning = true;
    this.detectFrame();
  }

  /**
   * Stop monitoring
   */
  stopMonitoring() {
    this.isRunning = false;
  }

  /**
   * Register callback for detection events
   */
  onDetection(callback) {
    this.detectionCallbacks.push(callback);
  }

  /**
   * Trigger detection callbacks
   */
  triggerDetection(detectionType, severity, confidence, details) {
    const now = Date.now();
    if (now - this.lastAlertTime < this.alertCooldown) {
      return; // Prevent alert spam
    }
    this.lastAlertTime = now;

    this.detectionCallbacks.forEach(callback => {
      callback({
        type: detectionType,
        severity,
        confidence,
        details,
        timestamp: new Date().toISOString(),
      });
    });
  }

  /**
   * Analyze a frame for cheating detection
   */
  async detectFrame() {
    if (!this.isRunning || !this.webcamRef || !this.facemeshModel) {
      return;
    }

    try {
      const predictions = await this.facemeshModel.estimateFaces(this.webcamRef, false);
      const posePredictions = await this.posenetModel.estimateSinglePose(this.webcamRef);

      // Check for multiple faces
      if (predictions.length > 1) {
        this.triggerDetection(
          'multiple_faces',
          'high',
          0.95,
          `Detected ${predictions.length} faces in frame`
        );
      }

      // Check for no face
      if (predictions.length === 0) {
        this.noFaceCounter++;
        if (this.noFaceCounter >= this.noFaceThreshold) {
          this.triggerDetection(
            'no_face',
            'high',
            0.9,
            'No face detected for extended period'
          );
          this.noFaceCounter = 0; // Reset after alert
        }
      } else {
        this.noFaceCounter = 0;
      }

      // Analyze head pose if face is detected
      if (predictions.length === 1 && posePredictions) {
        this.analyzeHeadPose(predictions[0], posePredictions);
      }

      // Draw visualization
      this.drawDetections(predictions, posePredictions);

      // Continue monitoring
      requestAnimationFrame(() => this.detectFrame());
    } catch (error) {
      console.error('Error during frame detection:', error);
      requestAnimationFrame(() => this.detectFrame());
    }
  }

  /**
   * Analyze head pose for unusual positioning
   */
  analyzeHeadPose(facePrediction, posePrediction) {
    if (!facePrediction.forehead || !facePrediction.chin) {
      return;
    }

    const foreheadY = facePrediction.forehead[1];
    const chinY = facePrediction.chin[1];
    const faceAngle = Math.atan2(chinY - foreheadY, 0) * (180 / Math.PI);

    // Check for extreme head angles (looking away, tilting too much)
    if (Math.abs(faceAngle) > 45) {
      this.triggerDetection(
        'head_pose_unusual',
        'medium',
        0.85,
        `Unusual head pose detected: ${Math.abs(faceAngle).toFixed(1)}°`
      );
    }

    // Check if face is looking down (possible cheating)
    if (faceAngle > 30) {
      this.triggerDetection(
        'suspicious_movement',
        'medium',
        0.8,
        'Face looking down excessively'
      );
    }
  }

  /**
   * Draw visualization on canvas
   */
  drawDetections(facePredictions, posePrediction) {
    if (!this.canvasRef) return;

    const ctx = this.canvasRef.getContext('2d');
    const width = this.canvasRef.width;
    const height = this.canvasRef.height;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Draw face landmarks
    facePredictions.forEach((prediction, index) => {
      prediction.landmarks.forEach(point => {
        ctx.fillStyle = index === 0 ? '#00FF00' : '#FF0000'; // Green for first face, red for others
        ctx.beginPath();
        ctx.arc(point[0], point[1], 2, 0, 2 * Math.PI);
        ctx.fill();
      });
    });

    // Draw skeleton if pose detected
    if (posePrediction) {
      drawSkeleton(ctx, posePrediction.keypoints);
    }
  }
}

/**
 * Draw skeleton from pose keypoints
 */
const drawSkeleton = (ctx, keypoints) => {
  const adjacentKeyPoints = [
    [5, 6], [5, 7], [7, 9], [6, 8], [8, 10],
    [5, 11], [6, 12], [11, 12], [11, 13],
    [13, 15], [12, 14], [14, 16]
  ];

  adjacentKeyPoints.forEach(([startIdx, endIdx]) => {
    const startPoint = keypoints[startIdx].position;
    const endPoint = keypoints[endIdx].position;

    if (keypoints[startIdx].score > 0.5 && keypoints[endIdx].score > 0.5) {
      ctx.strokeStyle = '#00FFFF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(startPoint.x, startPoint.y);
      ctx.lineTo(endPoint.x, endPoint.y);
      ctx.stroke();
    }
  });
};

export { ComputerVisionManager, drawSkeleton };
