import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY || "");

export async function POST(request: Request) {
  try {
    const { projectIdea } = await request.json();

    if (!projectIdea) {
      return NextResponse.json({ error: "Project idea is required" }, { status: 400 });
    }

    const prompt = `You are an AI Project Architect. Analyze this idea: ${projectIdea}.
    
    IMPORTANT: You MUST respond with ONLY a valid JSON object. No markdown, no code blocks.
    
    Structure:
    {
      "summary": "2-3 sentences about the app",
      "mermaid_code": "graph TD; ... (A mermaid diagram)",
      "tech_stack": [
        {"name": "React", "category": "Frontend", "reason": "Fast UI"}
      ],
      "mvp_roadmap": ["Step 1", "Step 2", "Step 3"],
      "risks": "Main challenge"
    }`;

    // Priority: gemini-3-flash-preview first!
    const modelsToTry = [
      "gemini-3-flash-preview", 
      "gemini-3-pro-preview",
      "gemini-2.0-flash"
    ];

    let text = "";
    let lastError: any = null;

    for (const modelName of modelsToTry) {
      try {
        console.log(`--- Trying requested model: ${modelName} ---`);
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent(prompt);
        text = result.response.text();
        
        if (text) {
          console.log(`✅ Success with ${modelName}`);
          break; 
        }
      } catch (err: any) {
        lastError = err;
        console.warn(`❌ ${modelName} hit a limit or failed: ${err.message}`);
      }
    }

    if (!text) {
      throw new Error(lastError?.message || "Could not connect to any AI models.");
    }

    // Clean up response (removes ```json ... ```)
    const cleanedText = text.replace(/```json|```/g, "").trim();
    const parsedData = JSON.parse(cleanedText);

    return NextResponse.json(parsedData);

  } catch (error: any) {
    console.error("Final Error:", error.message);
    return NextResponse.json(
      { error: "Generation Failed", details: error.message },
      { status: 500 }
    );
  }
}