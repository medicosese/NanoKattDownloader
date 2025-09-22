import { GoogleGenAI } from "@google/genai";
import type { Video } from "../../shared/schema";

const ai = new GoogleGenAI({ 
  apiKey: process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY || ""
});

export async function searchYouTubeWithGemini(query: string, offset = 0): Promise<Video[]> {
  if (!process.env.GEMINI_API_KEY && !process.env.VITE_GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY environment variable is required");
  }

  try {
    const searchPrompt = `
You are a YouTube search assistant. Given a user query, find the most relevant YouTube videos.

User query: "${query}"
Offset: ${offset} (for pagination)

Return exactly ${offset === 0 ? '5' : '10'} YouTube video results in JSON format with this exact structure:
{
  "videos": [
    {
      "id": "unique_video_id",
      "title": "Video title",
      "channel": "Channel name",
      "url": "https://www.youtube.com/watch?v=VIDEO_ID",
      "thumbnail": "https://img.youtube.com/vi/VIDEO_ID/mqdefault.jpg",
      "duration": "MM:SS format",
      "views": "formatted view count (e.g. 1.2M views)"
    }
  ]
}

Requirements:
- Return REAL YouTube videos that exist and match the query
- Use actual YouTube video IDs in URLs and thumbnails
- Include popular, relevant results
- Vary the results to show different creators
- Format durations as MM:SS or HH:MM:SS
- Format view counts with K, M, B suffixes
- If offset > 0, return different results for pagination

Only respond with valid JSON, no additional text.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            videos: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  id: { type: "string" },
                  title: { type: "string" },
                  channel: { type: "string" },
                  url: { type: "string" },
                  thumbnail: { type: "string" },
                  duration: { type: "string" },
                  views: { type: "string" }
                },
                required: ["id", "title", "channel", "url", "thumbnail", "duration", "views"]
              }
            }
          },
          required: ["videos"]
        }
      },
      contents: searchPrompt
    });

    const rawJson = response.text;
    console.log(`Gemini search response for "${query}":`, rawJson);

    if (rawJson) {
      const data = JSON.parse(rawJson);
      return data.videos || [];
    } else {
      throw new Error("Empty response from Gemini");
    }
  } catch (error) {
    console.error("Gemini search error:", error);
    
    // Fallback: return empty array instead of throwing
    // In production, you might want to use a backup search method
    return [];
  }
}
