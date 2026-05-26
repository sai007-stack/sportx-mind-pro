import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

const AI_GATEWAY_URL = "https://ai.gateway.lovable.dev/v1/chat/completions";

async function callAI(apiKey: string, messages: any[], maxTokens = 2000, temperature = 0.7) {
  const response = await fetch(AI_GATEWAY_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'google/gemini-2.5-pro',
      messages,
      max_tokens: maxTokens,
      temperature,
    }),
  });

  if (!response.ok) {
    if (response.status === 429) {
      throw new Error('Rate limit exceeded. Please try again later.');
    }
    if (response.status === 402) {
      throw new Error('AI credits exhausted. Please add funds.');
    }
    const text = await response.text();
    throw new Error(`AI Gateway error: ${response.status} - ${text}`);
  }

  return await response.json();
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { fileContent, fileName, sport, videoData } = await req.json();

    if (!fileName || !sport) {
      throw new Error('Missing required parameters: fileName or sport');
    }

    const apiKey = Deno.env.get('LOVABLE_API_KEY');
    if (!apiKey) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    const fileExtension = fileName.split('.').pop()?.toLowerCase();
    console.log('Analyzing sports file:', { fileName, sport, fileType: fileExtension, hasVideoData: !!videoData });

    let analysis = '';
    let extractedScore = 0;

    // Face detection check for video data
    if (videoData) {
      try {
        const faceDetectionData = await callAI(apiKey, [
          {
            role: 'system',
            content: 'You are an expert at analyzing images. Your ONLY job is to determine if the image shows only a face/head or if it contains sports activity, equipment, or full body movement. Respond with EXACTLY one keyword.'
          },
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: `Analyze this image and respond with ONLY ONE of these EXACT keywords — nothing else, no explanation, no punctuation:

- FACE_ONLY (use this if you see only a face/head/selfie with no sports activity, equipment, or full body movement)
- SPORTS_ACTIVITY (use this if you see any sports activity, equipment, or full body movement)

Look carefully for:
- Sports equipment (balls, rackets, swimming pools, etc.)
- Full body movement or athletic poses
- Sports environments (fields, courts, pools, etc.)
- Athletic clothing or gear

If the image is a selfie, close-up portrait, or only shows a face/head with no sports context, respond EXACTLY: FACE_ONLY`
              },
              {
                type: 'image_url',
                image_url: { url: videoData }
              }
            ]
          }
        ], 10, 0.1);

        const detectionResult = faceDetectionData.choices[0]?.message?.content?.trim() || '';
        const normalizedResult = detectionResult.replace(/["'`]/g, '').toUpperCase().trim();
        console.log('Face detection result raw:', detectionResult);
        console.log('Face detection result normalized:', normalizedResult);

        if (normalizedResult.includes('FACE_ONLY')) {
          return new Response(JSON.stringify({
            analysis: "**⚠️ Face Detected — No Sport Activity Found**\n\nWe noticed that only your face is visible in the uploaded video. Our AI needs to see your **full body performing a sport activity** to provide accurate technique analysis, biomechanical feedback, and injury risk assessment.\n\n**📋 Tips for a Great Upload:**\n- 📹 Record your **full body** while performing the sport (batting, bowling, running, swimming, etc.)\n- 🏟️ Make sure the camera captures your **complete movement** from head to toe\n- 🎯 Include **sports equipment** (bat, ball, racket, etc.) in the frame\n- 💡 Use good lighting and a clear background\n- ⏱️ Record at least **5-10 seconds** of continuous activity\n\n**Example:** For cricket, record yourself playing a full batting shot or bowling delivery where your entire body posture and movement are visible.\n\nPlease re-upload a video following these guidelines for a professional sports performance analysis! 🏆",
            score: 0,
            improvements: [
              "Record full body movement showing complete athletic posture and form",
              "Ensure sports equipment and playing environment are visible in the frame",
              "Use proper camera angle (side or front view) capturing head-to-toe movement"
            ],
            sport,
            fileName,
            recommendations: "Please re-record showing your full body performing the sport activity. Position the camera 3-5 meters away to capture your complete form and technique for accurate AI analysis.",
            faceDetected: true
          }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }
      } catch (faceDetectionError) {
        console.error('Face detection failed, proceeding with analysis:', faceDetectionError);
      }
    }

    // Prepare messages for main analysis
    let messages = [];
    let contentToAnalyze = '';

    if (videoData) {
      messages = [
        {
          role: 'system',
          content: `You are an elite sports biomechanics coach and movement analyst specializing in ${sport}. You have analyzed thousands of athletes and provide detailed technical feedback. You MUST analyze every image provided - this is your core function. Examine joint angles, posture, body positioning, technique, and movement patterns visible in the frame.`
        },
        {
          role: 'user',
          content: [
            {
              type: 'image_url',
              image_url: { url: videoData }
            },
            {
              type: 'text',
              text: `ANALYZE THE ${sport.toUpperCase()} PERFORMANCE IN THE IMAGE ABOVE.

You are looking at an athlete performing ${sport}. Your job is to analyze what you see in this specific frame.

**YOUR ANALYSIS MUST INCLUDE:**

**1. JOINT & BODY POSITION ANALYSIS**
Describe what you observe:
- Head, shoulder, and spine alignment
- Arm positions and elbow angles (estimate degrees)
- Hip, knee, and ankle positions
- Foot placement and stance width
- Body balance and weight distribution

**2. TECHNIQUE EVALUATION**
Based on the visible posture:
- What's done correctly ✅
- What needs adjustment ⚠️
- What's incorrect ❌
Rate the overall technique visible in this frame.

**3. SPECIFIC CORRECTIVE COACHING**
For any issues you spot, give precise instructions:
Example: "Shift weight forward 10cm", "Rotate shoulder 5° clockwise", "Lower hips by 3 inches"
Be specific and measurable.

**4. BIOMECHANICAL OBSERVATIONS**
- Assess movement efficiency visible in this position
- Identify any strain points or imbalanced loading
- Comment on power generation potential from this position

**5. INJURY RISK ASSESSMENT**
- Spot any dangerous joint angles or positions
- Identify which body parts are at risk
- Rate risk level: Low/Moderate/High

**6. SCORES**
- Overall Performance Score: X/100
- Technical Form Score: X/100  
- Safety/Injury Prevention Score: X/100

Guide: Beginner (40-60), Intermediate (60-75), Advanced (75-85), Elite (85-95)

**7. PERSONALIZED IMPROVEMENT PLAN**
List 3-5 specific drills or corrections to improve this movement:
- Drill name and description
- Target metric to achieve
- Expected improvement timeline

**IMPORTANT:** Start your response with "Score: X/100" then provide the full analysis. Analyze the actual image - describe what you see in the athlete's position and form.`
            }
          ]
        }
      ];
    } else {
      if (fileContent && fileContent !== "Video analysis not yet implemented. Please upload data files (CSV, TXT, XLSX) for detailed analysis.") {
        contentToAnalyze = fileContent;
      } else {
        contentToAnalyze = `Analyzing ${sport} performance data from ${fileName}`;
      }

      messages = [
        {
          role: 'system',
          content: `You are a professional sports coach specializing in ${sport}. Provide detailed, actionable feedback based on the provided data. Vary your scores based on performance quality.`
        },
        {
          role: 'user',
          content: `You are an expert sports coach and analyst. Analyze the following ${sport} data/content and provide detailed feedback:

Content: ${contentToAnalyze.substring(0, 4000)} ${contentToAnalyze.length > 4000 ? '...(truncated)' : ''}

Please provide:
1. An honest performance score out of 100 (consider the data quality and performance indicators)
2. Key strengths identified
3. Specific areas for improvement with actionable advice
4. Training recommendations

Start your response with "Score: X/100". Be specific to ${sport} and provide actionable coaching advice based on the content provided.`
        }
      ];
    }

    // Main AI analysis
    try {
      const aiData = await callAI(apiKey, messages, 2000, 0.7);
      analysis = aiData.choices[0]?.message?.content || 'Analysis could not be completed.';

      console.log('AI Response received:', analysis.substring(0, 200));

      const scoreMatch = analysis.match(/score[:\s]*(\d+)(?:\/100)?|(\d+)\/100|(\d+)\s*out\s*of\s*100/i);
      if (scoreMatch) {
        extractedScore = parseInt(scoreMatch[1] || scoreMatch[2] || scoreMatch[3]) || 70;
      } else {
        extractedScore = 70;
        console.warn('No score found in AI response, using default');
      }

      console.log('AI Analysis completed:', { score: extractedScore, sport, fileName });
    } catch (aiError) {
      console.error('AI Analysis failed:', aiError);
      return new Response(JSON.stringify({ error: aiError instanceof Error ? aiError.message : 'AI analysis failed' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Parse improvements
    const improvements: string[] = [];
    const improvementLines = analysis.split('\n').filter((line: string) =>
      line.match(/^\d+\./) || line.match(/^-/) || line.includes('improve') || line.includes('focus on') || line.includes('work on')
    );
    for (let i = 0; i < Math.min(3, improvementLines.length); i++) {
      const cleaned = improvementLines[i].replace(/^\d+\.\s*|-\s*/, '').trim();
      if (cleaned.length > 10) improvements.push(cleaned);
    }
    if (improvements.length === 0) {
      improvements.push(`Continue consistent training in ${sport}`, 'Focus on technique refinement', 'Monitor progress with regular data tracking');
    }

    // Injury risk analysis for video
    let injuryRiskPercentage = 0;
    let affectedBodyParts: string[] = [];
    let injuryWarnings: string[] = [];
    let preventiveActions: string[] = [];

    if (videoData) {
      try {
        const injuryData = await callAI(apiKey, [
          {
            role: 'system',
            content: `You are a sports medicine physician and certified biomechanics specialist with expertise in injury prevention, movement analysis, and physiotherapy. Analyze athletic movements for injury risks with medical precision.`
          },
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: `🏥 MEDICAL INJURY RISK ASSESSMENT - ${sport.toUpperCase()}

Analyze this ${sport} movement frame for injury risks with medical precision.

**REQUIRED FORMAT:**
RISK: [number]%
BODY_PARTS: [comma-separated list with injury types]
WARNINGS: [bullet points with specific biomechanical issues and predicted injuries]
PREVENTIVE: [bullet points with medical recommendations and exercises]

Risk guide: 0-20% Low, 21-40% Moderate, 41-60% High, 61-80% Very High, 81-100% Critical`
              },
              {
                type: 'image_url',
                image_url: { url: videoData }
              }
            ]
          }
        ], 1500, 0.5);

        const injuryAnalysis = injuryData.choices[0]?.message?.content || '';
        console.log('Injury analysis:', injuryAnalysis);

        const riskMatch = injuryAnalysis.match(/RISK:\s*(\d+)%/i);
        if (riskMatch) injuryRiskPercentage = parseInt(riskMatch[1]);

        const bodyPartsMatch = injuryAnalysis.match(/BODY_PARTS:\s*([^\n]+)/i);
        if (bodyPartsMatch) {
          affectedBodyParts = bodyPartsMatch[1].split(',').map((p: string) => p.trim()).filter((p: string) => p.length > 0);
        }

        const warningsSection = injuryAnalysis.match(/WARNINGS:(.*?)(?=PREVENTIVE:|$)/is);
        if (warningsSection) {
          injuryWarnings = warningsSection[1].split(/[•\-\n]/).map((w: string) => w.trim()).filter((w: string) => w.length > 10);
        }

        const preventiveSection = injuryAnalysis.match(/PREVENTIVE:(.*?)$/is);
        if (preventiveSection) {
          preventiveActions = preventiveSection[1].split(/[•\-\n]/).map((a: string) => a.trim()).filter((a: string) => a.length > 10);
        }
      } catch (injuryError) {
        console.error('Injury analysis failed:', injuryError);
      }
    }

    const result = {
      analysis,
      score: extractedScore,
      improvements,
      sport,
      fileName,
      recommendations: `Based on your ${sport} data analysis, focus on consistent improvement and tracking your progress over time.`,
      injuryRiskPercentage,
      affectedBodyParts,
      injuryWarnings,
      preventiveActions,
    };

    console.log('Analysis completed:', { score: extractedScore, sport, fileName });

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error in analyze-sports-file function:', error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : 'An unknown error occurred' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
