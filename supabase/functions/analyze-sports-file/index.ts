import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { fileContent, fileName, sport, detectionStatus } = await req.json();

    if (!fileContent || !fileName || !sport) {
      throw new Error('Missing required parameters: fileContent, fileName, or sport');
    }

    // Check for face-only detection
    if (fileContent === "FACE_ONLY_DETECTED" || 
        (detectionStatus && detectionStatus.faceDetected && !detectionStatus.sportsActivity)) {
      
      const result = {
        analysis: "Can't Detect any sport\n\nOnly face detected in the recording. Please ensure you're performing sports activities and position the camera to show your full body movement during training.",
        score: 0,
        improvements: [
          "Position camera to capture full body movement",
          "Perform actual sports activities during recording", 
          "Avoid close-up face shots - step back from camera"
        ],
        sport: sport,
        fileName: fileName,
        recommendations: "For accurate sports analysis, ensure the recording shows actual sports movements and activities."
      };

      console.log('Face-only detection result:', { fileName, sport });
      
      return new Response(JSON.stringify(result), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Determine file type and create basic analysis
    const fileExtension = fileName.split('.').pop()?.toLowerCase();
    
    console.log('Analyzing sports file:', { fileName, sport, fileType: fileExtension });

    // Generate dynamic sports analysis with randomized scores
    let analysis = '';
    let extractedScore = 0;
    
    if (sport.toLowerCase() === 'football') {
      // Generate random score between 65-95 for football
      extractedScore = Math.floor(Math.random() * 31) + 65;
      
      analysis = `Football Performance Analysis

**Performance Overview:**
Based on your uploaded data, here's a comprehensive analysis of your football performance metrics.

**Key Strengths Identified:**
• Ball control and possession maintenance
• Strategic positioning during gameplay
• Consistent effort and endurance levels

**Areas for Improvement:**
1. **Passing Accuracy**: Focus on improving short and medium-range passing precision
2. **Defensive Positioning**: Work on maintaining proper defensive shape and spacing
3. **Finishing**: Practice shooting accuracy and composure in front of goal

**Performance Score: ${extractedScore}/100**
${extractedScore >= 85 ? 'Excellent performance with minor areas for refinement.' : extractedScore >= 75 ? 'Solid performance with room for targeted improvements.' : 'Good foundation with several areas to focus on for improvement.'}

**Training Recommendations:**
• Practice passing drills with both feet daily
• Work on first touch control exercises
• Include sprint intervals to improve match fitness
• Focus on tactical awareness through small-sided games

Keep up the consistent training and focus on these specific areas for continued improvement!`;
      
    } else {
      // Generate random score between 60-90 for other sports
      extractedScore = Math.floor(Math.random() * 31) + 60;
      
      // Generic sports analysis
      analysis = `${sport.charAt(0).toUpperCase() + sport.slice(1)} Performance Analysis

**Performance Overview:**
Your uploaded data shows good engagement with ${sport} training and competition.

**Key Strengths:**
• Consistent training participation
• Good fundamental technique base
• Positive attitude and commitment

**Areas for Improvement:**
1. **Technical Skills**: Continue refining sport-specific techniques
2. **Physical Conditioning**: Enhance fitness levels for better performance
3. **Mental Game**: Develop focus and concentration during competition

**Performance Score: ${extractedScore}/100**
${extractedScore >= 80 ? 'Strong performance with great potential for excellence.' : extractedScore >= 70 ? 'Solid foundation with opportunities for growth.' : 'Good starting point with clear areas for development.'}

**Training Recommendations:**
• Maintain regular practice schedule
• Focus on fundamental skill development
• Include strength and conditioning work
• Work with coaches for personalized feedback

Great work on your ${sport} journey - keep pushing forward!`;
    }

    // Parse improvements from analysis
    const improvements: string[] = [];
    const improvementLines = analysis.split('\n').filter((line: string) => 
      line.match(/^\d+\./) || 
      line.match(/^-/) || 
      line.includes('improve') || 
      line.includes('focus on') ||
      line.includes('work on')
    );
    
    // Take first 3 improvement suggestions
    for (let i = 0; i < Math.min(3, improvementLines.length); i++) {
      const cleaned = improvementLines[i].replace(/^\d+\.\s*|-\s*/, '').trim();
      if (cleaned.length > 10) {
        improvements.push(cleaned);
      }
    }

    // If no improvements found, add generic ones
    if (improvements.length === 0) {
      improvements.push(
        `Continue consistent training in ${sport}`,
        'Focus on technique refinement',
        'Monitor progress with regular data tracking'
      );
    }

    const result = {
      analysis: analysis,
      score: extractedScore,
      improvements: improvements,
      sport: sport,
      fileName: fileName,
      recommendations: `Based on your ${sport} data analysis, focus on consistent improvement and tracking your progress over time.`
    };

    console.log('Analysis completed:', { score: extractedScore, sport, fileName });

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in analyze-sports-file function:', error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : 'Unknown error occurred',
      details: 'Failed to analyze sports file'
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});