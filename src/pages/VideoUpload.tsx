import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Upload, Video, Play, Pause, Star, Volume2, VolumeX, FileText, Eye, AlertTriangle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useFaceDetection, type DetectionStatus } from "@/hooks/useFaceDetection";

const VideoUpload = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [selectedSport, setSelectedSport] = useState<string>("");
  const [feedback, setFeedback] = useState<{
    analysis: string;
    score: number;
    improvements: string[];
    sport: string;
    fileName: string;
  } | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [rating, setRating] = useState(0);
  const [detectionStatus, setDetectionStatus] = useState<DetectionStatus>({
    faceDetected: false,
    sportsActivity: false,
    isAnalyzing: false
  });
  
  const { isModelLoaded, startDetection, stopDetection } = useFaceDetection();

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const validTypes = ['video/', 'text/', 'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', '.csv', '.txt', '.xlsx', '.xls'];
      const isValid = validTypes.some(type => 
        file.type.startsWith(type) || 
        file.name.toLowerCase().endsWith('.csv') || 
        file.name.toLowerCase().endsWith('.txt') ||
        file.name.toLowerCase().endsWith('.xlsx') ||
        file.name.toLowerCase().endsWith('.xls')
      );
      
      if (isValid) {
        setUploadedFile(file);
        toast({
          title: "File uploaded",
          description: `${file.name} has been uploaded successfully.`,
        });
      } else {
        toast({
          title: "Invalid file",
          description: "Please upload a video file or sports data file (CSV, TXT, XLSX).",
          variant: "destructive",
        });
      }
    }
  };

  const startRecording = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: true, 
        audio: true 
      });
      setStream(mediaStream);
      
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        
        // Start face detection when video is playing
        videoRef.current.onloadedmetadata = () => {
          if (videoRef.current && isModelLoaded) {
            startDetection(videoRef.current, setDetectionStatus, 2000); // Check every 2 seconds
          }
        };
      }

      const mediaRecorder = new MediaRecorder(mediaStream);
      mediaRecorderRef.current = mediaRecorder;
      
      const chunks: BlobPart[] = [];
      mediaRecorder.ondataavailable = (event) => {
        chunks.push(event.data);
      };
      
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        setRecordedBlob(blob);
        mediaStream.getTracks().forEach(track => track.stop());
        setStream(null);
        stopDetection(); // Stop face detection when recording stops
      };
      
      mediaRecorder.start();
      setIsRecording(true);
      
      toast({
        title: "Recording started",
        description: "Recording your video with AI detection...",
      });
    } catch (error) {
      toast({
        title: "Camera access denied",
        description: "Please allow camera access to record videos.",
        variant: "destructive",
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      stopDetection(); // Stop face detection
      setIsRecording(false);
      
      const message = detectionStatus.faceDetected && !detectionStatus.sportsActivity 
        ? "Recording stopped. Warning: Only face detected - no sports activity found."
        : "Your video has been recorded successfully.";
        
      toast({
        title: "Recording stopped",
        description: message,
        variant: detectionStatus.faceDetected && !detectionStatus.sportsActivity ? "destructive" : "default"
      });
    }
  };

  const analyzeFile = async () => {
    if (!uploadedFile && !recordedBlob) {
      toast({
        title: "Missing file",
        description: "Please upload a file or record a video first.",
        variant: "destructive",
      });
      return;
    }

    if (!selectedSport) {
      toast({
        title: "Missing sport selection",
        description: "Please select a sport for analysis.",
        variant: "destructive",
      });
      return;
    }

    // Check for recorded video with face-only detection
    if (recordedBlob && detectionStatus.faceDetected && !detectionStatus.sportsActivity) {
      setFeedback({
        analysis: "Can't Detect any sport",
        score: 0,
        improvements: ["Please ensure you're performing sports activities", "Avoid close-up face shots", "Position camera to show full body movement"],
        sport: selectedSport,
        fileName: "Recorded Video"
      });
      
      toast({
        title: "No sports activity detected",
        description: "Only face detected. Please record sports activities.",
        variant: "destructive",
      });
      return;
    }

    setIsAnalyzing(true);
    setAnalysisProgress(0);
    
    try {
      // Simulate progress while reading file
      const progressInterval = setInterval(() => {
        setAnalysisProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 15;
        });
      }, 300);

      let fileContent = "";
      let fileName = "";
      
      if (recordedBlob) {
        // For recorded videos, indicate it's a live recording
        fileContent = "Live recorded video for sports analysis";
        fileName = "Live Recording";
        
        // Include detection status in the analysis
        if (detectionStatus.faceDetected && !detectionStatus.sportsActivity) {
          fileContent = "FACE_ONLY_DETECTED";
        }
      } else if (uploadedFile) {
        fileName = uploadedFile.name;
        
        if (uploadedFile.type.startsWith('video/')) {
          fileContent = "Uploaded video file for analysis";
        } else {
          // Read text-based files
          fileContent = await uploadedFile.text();
        }
      }

      clearInterval(progressInterval);
      setAnalysisProgress(95);

      // Call the edge function for analysis
      const { data, error } = await supabase.functions.invoke('analyze-sports-file', {
        body: {
          fileContent,
          fileName,
          sport: selectedSport,
          detectionStatus: recordedBlob ? detectionStatus : null
        }
      });

      if (error) {
        throw new Error(error.message || 'Analysis failed');
      }

      if (data.error) {
        throw new Error(data.error);
      }

      setFeedback(data);
      setAnalysisProgress(100);
      
      toast({
        title: "Analysis complete!",
        description: `Your ${selectedSport} performance analysis is ready.`,
      });
    } catch (error) {
      console.error('Analysis error:', error);
      toast({
        title: "Analysis failed",
        description: error instanceof Error ? error.message : "Unable to analyze the file. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleRating = (stars: number) => {
    setRating(stars);
    toast({
      title: "Feedback rated",
      description: `Thank you for rating this feedback ${stars} stars!`,
    });
  };

  const speakFeedback = () => {
    if (feedback?.analysis) {
      const utterance = new SpeechSynthesisUtterance(feedback.analysis);
      utterance.rate = 0.9;
      utterance.pitch = 1;
      speechSynthesis.speak(utterance);
      setIsPlaying(true);
      utterance.onend = () => setIsPlaying(false);
    }
  };

  const stopSpeaking = () => {
    speechSynthesis.cancel();
    setIsPlaying(false);
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20 py-8">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mb-4">
              Sports Performance Analysis
            </h1>
            <p className="text-muted-foreground text-lg">
              Upload your training data or videos for AI-powered coaching insights
            </p>
          </div>

          <Tabs defaultValue="upload" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="upload" className="flex items-center gap-2">
                <Upload className="h-4 w-4" />
                Upload Files
              </TabsTrigger>
              <TabsTrigger value="data" className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Sports Data
              </TabsTrigger>
              <TabsTrigger value="record" className="flex items-center gap-2">
                <Video className="h-4 w-4" />
                Record Live
              </TabsTrigger>
            </TabsList>

            <TabsContent value="upload" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Upload Sports Files</CardTitle>
                  <CardDescription>
                    Upload videos or data files for AI-powered sports analysis
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Select Your Sport</label>
                    <Select value={selectedSport} onValueChange={setSelectedSport}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose your sport" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="football">Football</SelectItem>
                        <SelectItem value="swimming">Swimming</SelectItem>
                        <SelectItem value="cricket">Cricket</SelectItem>
                        <SelectItem value="basketball">Basketball</SelectItem>
                        <SelectItem value="tennis">Tennis</SelectItem>
                        <SelectItem value="running">Running</SelectItem>
                        <SelectItem value="cycling">Cycling</SelectItem>
                        <SelectItem value="soccer">Soccer</SelectItem>
                        <SelectItem value="volleyball">Volleyball</SelectItem>
                        <SelectItem value="baseball">Baseball</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
                    <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-lg font-medium mb-2">Click to upload files</p>
                    <p className="text-muted-foreground mb-4">
                      Supports Videos (MP4, MOV), Data Files (CSV, TXT, XLSX)
                    </p>
                    <Button onClick={() => fileInputRef.current?.click()}>
                      Choose File
                    </Button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="video/*,.csv,.txt,.xlsx,.xls"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </div>
                  {uploadedFile && (
                    <div className="mt-4 p-4 bg-muted rounded-lg">
                      <p className="font-medium">Selected: {uploadedFile.name}</p>
                      <p className="text-sm text-muted-foreground">
                        Type: {uploadedFile.type || 'Unknown'} | Size: {(uploadedFile.size / (1024 * 1024)).toFixed(2)} MB
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="data" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Sports Data Analysis</CardTitle>
                  <CardDescription>
                    Upload your training logs, performance data, or statistics for detailed analysis
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div className="p-4 border rounded-lg text-center">
                      <FileText className="h-8 w-8 mx-auto mb-2 text-primary" />
                      <h3 className="font-medium">CSV Files</h3>
                      <p className="text-sm text-muted-foreground">Performance metrics, times, scores</p>
                    </div>
                    <div className="p-4 border rounded-lg text-center">
                      <FileText className="h-8 w-8 mx-auto mb-2 text-primary" />
                      <h3 className="font-medium">Training Logs</h3>
                      <p className="text-sm text-muted-foreground">Text files with workout notes</p>
                    </div>
                    <div className="p-4 border rounded-lg text-center">
                      <FileText className="h-8 w-8 mx-auto mb-2 text-primary" />
                      <h3 className="font-medium">Spreadsheets</h3>
                      <p className="text-sm text-muted-foreground">Excel files with detailed stats</p>
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">Select Your Sport</label>
                    <Select value={selectedSport} onValueChange={setSelectedSport}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose your sport" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="football">Football</SelectItem>
                        <SelectItem value="swimming">Swimming</SelectItem>
                        <SelectItem value="cricket">Cricket</SelectItem>
                        <SelectItem value="basketball">Basketball</SelectItem>
                        <SelectItem value="tennis">Tennis</SelectItem>
                        <SelectItem value="running">Running</SelectItem>
                        <SelectItem value="cycling">Cycling</SelectItem>
                        <SelectItem value="soccer">Soccer</SelectItem>
                        <SelectItem value="volleyball">Volleyball</SelectItem>
                        <SelectItem value="baseball">Baseball</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
                    <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-lg font-medium mb-2">Upload your sports data</p>
                    <p className="text-muted-foreground mb-4">
                      CSV, TXT, or Excel files with training data
                    </p>
                    <Button onClick={() => fileInputRef.current?.click()}>
                      Choose Data File
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="record" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Record Live Video</CardTitle>
                  <CardDescription>
                    Record directly using your camera for instant feedback
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="bg-muted rounded-lg overflow-hidden relative">
                      <video
                        ref={videoRef}
                        autoPlay
                        muted
                        className="w-full h-64 object-cover"
                        style={{ display: stream || recordedBlob ? 'block' : 'none' }}
                      />
                      {!stream && !recordedBlob && (
                        <div className="h-64 flex items-center justify-center">
                          <div className="text-center">
                            <Video className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                            <p className="text-muted-foreground">Camera preview will appear here</p>
                            {!isModelLoaded && (
                              <p className="text-sm text-muted-foreground mt-2">
                                Loading AI detection model...
                              </p>
                            )}
                          </div>
                        </div>
                      )}
                      
                      {/* Real-time detection status overlay */}
                      {isRecording && detectionStatus.isAnalyzing && (
                        <div className="absolute top-4 right-4 bg-black/70 text-white px-3 py-2 rounded-lg">
                          <div className="flex items-center gap-2 text-sm">
                            <Eye className="h-4 w-4" />
                            <div>
                              <div>Face: {detectionStatus.faceDetected ? '✓' : '✗'}</div>
                              <div>Sports: {detectionStatus.sportsActivity ? '✓' : '✗'}</div>
                            </div>
                          </div>
                        </div>
                      )}
                      
                      {/* Warning overlay for face-only detection */}
                      {isRecording && detectionStatus.faceDetected && !detectionStatus.sportsActivity && (
                        <div className="absolute inset-0 bg-red-500/20 border-2 border-red-500 flex items-center justify-center">
                          <div className="bg-red-500 text-white px-4 py-2 rounded-lg flex items-center gap-2">
                            <AlertTriangle className="h-5 w-5" />
                            <span className="font-medium">Only face detected - Show sports activity!</span>
                          </div>
                        </div>
                      )}
                    </div>
                    
                    {/* Detection guidance */}
                    {isRecording && (
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                        <h4 className="font-medium text-blue-900 mb-2">Recording Tips:</h4>
                        <ul className="text-sm text-blue-800 space-y-1">
                          <li>• Position camera to show your full body</li>
                          <li>• Perform actual sports movements</li>
                          <li>• Avoid close-up face shots only</li>
                          <li>• Ensure good lighting and clear view</li>
                        </ul>
                      </div>
                    )}
                    
                    <div className="flex gap-4 justify-center">
                      {!isRecording ? (
                        <Button 
                          onClick={startRecording} 
                          className="flex items-center gap-2"
                          disabled={!isModelLoaded}
                        >
                          <Video className="h-4 w-4" />
                          {isModelLoaded ? "Start Recording" : "Loading AI Model..."}
                        </Button>
                      ) : (
                        <Button onClick={stopRecording} variant="destructive" className="flex items-center gap-2">
                          <Pause className="h-4 w-4" />
                          Stop Recording
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {(uploadedFile || recordedBlob) && selectedSport && (
            <Card>
              <CardHeader>
                <CardTitle>Analyze Your {selectedSport} Performance</CardTitle>
                <CardDescription>
                  Get AI-powered coaching insights and personalized feedback
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center">
                  <Button 
                    onClick={analyzeFile} 
                    disabled={isAnalyzing || !selectedSport}
                    size="lg"
                    className="mb-4"
                  >
                    {isAnalyzing ? "Analyzing..." : `Analyze ${selectedSport} Data`}
                  </Button>
                  {isAnalyzing && (
                    <div className="space-y-2">
                      <Progress value={analysisProgress} className="w-full" />
                      <p className="text-sm text-muted-foreground">
                        AI is analyzing your {selectedSport} performance... {analysisProgress}%
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {(uploadedFile || recordedBlob) && !selectedSport && (
            <Card>
              <CardContent className="text-center py-8">
                <p className="text-muted-foreground">
                  Please select your sport above to continue with the analysis.
                </p>
              </CardContent>
            </Card>
          )}

          {feedback && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  {feedback.sport} Performance Analysis
                  <Badge variant="secondary" className="text-lg px-3 py-1">
                    Score: {feedback.score}/100
                  </Badge>
                </CardTitle>
                <CardDescription>
                  Analysis for: {feedback.fileName}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="bg-muted/50 p-4 rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold">Detailed Coaching Insights</h4>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={isPlaying ? stopSpeaking : speakFeedback}
                        className="flex items-center gap-2"
                      >
                        {isPlaying ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                        {isPlaying ? "Stop" : "Listen"}
                      </Button>
                    </div>
                  </div>
                  <p className="text-sm leading-relaxed whitespace-pre-line">{feedback.analysis}</p>
                </div>

                <div>
                  <h4 className="font-semibold mb-3">Key Improvements</h4>
                  <div className="space-y-2">
                    {feedback.improvements.map((improvement, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-primary rounded-full" />
                        <span className="text-sm">{improvement}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="font-semibold mb-3">Rate This Feedback</h4>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        onClick={() => handleRating(star)}
                        className="hover:scale-110 transition-transform"
                      >
                        <Star
                          className={`h-6 w-6 ${
                            star <= rating
                              ? "fill-yellow-400 text-yellow-400"
                              : "text-gray-300"
                          }`}
                        />
                      </button>
                    ))}
                    {rating > 0 && (
                      <span className="ml-2 text-sm text-muted-foreground">
                        {rating} star{rating !== 1 ? 's' : ''}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <Button onClick={() => navigate("/dashboard")} variant="outline">
                    Back to Dashboard
                  </Button>
                  <Button onClick={() => window.location.reload()}>
                    Upload Another Video
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default VideoUpload;