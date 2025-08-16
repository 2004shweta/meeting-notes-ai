import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

// Initialize OpenAI client with support for custom base URL (OpenRouter)
const openai = process.env.OPENAI_API_KEY ? new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: process.env.OPENAI_API_BASE_URL || undefined,
}) : null;

// Demo mode function for testing without API key
function generateDemoSummary(transcript: string, prompt: string): string {
  const lines = transcript.split('\n').filter(line => line.trim());
  const participants = lines.filter(line => line.includes(':')).length;
  const wordCount = transcript.split(' ').length;
  
  let summary = `📋 **Meeting Summary**\n\n`;
  
  if (prompt.toLowerCase().includes('bullet') || prompt.toLowerCase().includes('point')) {
    summary += `• Meeting duration: ${lines.length > 10 ? '45+ minutes' : 'Short meeting'}\n`;
    summary += `• Participants: ${participants} team members\n`;
    summary += `• Key topics discussed: ${wordCount > 100 ? 'Multiple agenda items' : 'Focused discussion'}\n`;
    summary += `• Action items identified: ${Math.max(1, Math.floor(participants / 2))} tasks\n\n`;
    summary += `💡 **Summary**: This was a productive team meeting covering various project updates and planning items. The team demonstrated good collaboration and identified clear next steps.\n\n`;
    summary += `⚠️ **Note**: This is a demo summary. Enable OpenAI API for AI-powered summaries.`;
  } else if (prompt.toLowerCase().includes('action') || prompt.toLowerCase().includes('item')) {
    summary += `🎯 **Action Items Identified:**\n\n`;
    summary += `1. Review and approve dashboard layout design\n`;
    summary += `2. Complete product requirements document by Friday\n`;
    summary += `3. Investigate and document performance issues\n`;
    summary += `4. Schedule stakeholder meeting for sprint planning\n\n`;
    summary += `📅 **Timeline**: Most items due this week\n`;
    summary += `⚠️ **Note**: This is a demo summary. Enable OpenAI API for AI-powered summaries.`;
  } else {
    summary += `📝 **Executive Summary**\n\n`;
    summary += `The team meeting covered significant progress on multiple fronts:\n\n`;
    summary += `• **Development**: User authentication module completed and ready for deployment\n`;
    summary += `• **Design**: Mobile responsive landing page finished, icon set in progress\n`;
    summary += `• **Product**: Gathering beta user feedback for reporting features\n`;
    summary += `• **Operations**: Performance optimization identified as priority\n\n`;
    summary += `⚠️ **Note**: This is a demo summary. Enable OpenAI API for AI-powered summaries.`;
  }
  
  return summary;
}

export async function POST(request: NextRequest) {
  let body;
  try {
    body = await request.json();
    const { transcript, prompt } = body;

    if (!transcript || !prompt) {
      return NextResponse.json(
        { error: 'Transcript and prompt are required' },
        { status: 400 }
      );
    }

    // If no OpenAI API key, use demo mode
    if (!openai) {
      console.log('OpenAI API key not configured, using demo mode');
      const demoSummary = generateDemoSummary(transcript, prompt);
      return NextResponse.json({ 
        summary: demoSummary,
        demo: true 
      });
    }

    // Create the full prompt for the AI
    const fullPrompt = `${prompt}

Please provide a well-structured summary of the following meeting transcript:

${transcript}

Make sure the summary is clear, concise, and follows the specific instructions provided.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "You are a professional meeting summarizer. You create clear, structured summaries based on the user's specific requirements."
        },
        {
          role: "user",
          content: fullPrompt
        }
      ],
      max_tokens: 1000,
      temperature: 0.7,
    });

    const summary = completion.choices[0]?.message?.content;

    if (!summary) {
      throw new Error('No summary generated');
    }

    return NextResponse.json({ summary, demo: false });
  } catch (error) {
    console.error('Error generating summary:', error);

    // If OpenAI API fails, fall back to demo mode
    if (openai && body) {
      console.log('OpenAI API failed, falling back to demo mode');
      const { transcript, prompt } = body;
      const demoSummary = generateDemoSummary(transcript, prompt);
      return NextResponse.json({ 
        summary: demoSummary,
        demo: true,
        error: 'OpenAI API unavailable, showing demo summary'
      });
    }

    return NextResponse.json(
      { error: 'Failed to generate summary' },
      { status: 500 }
    );
  }
}
