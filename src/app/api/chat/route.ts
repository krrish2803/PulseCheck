import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { message, contextData } = await request.json();
    const nvidiaKey = process.env.NVIDIA_API_KEY;

    if (!nvidiaKey) {
      await new Promise(resolve => setTimeout(resolve, 1000));
      return NextResponse.json({ 
        reply: "I am running in Mock Mode (No NVIDIA API Key). Based on the context, it seems AcmeCRM increased their starter price. We should capture their churned users!" 
      }, { status: 200 });
    }

    const nvidiaResponse = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${nvidiaKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: "meta/llama-3.1-70b-instruct",
        messages: [
          {
            role: "system",
            content: `You are Pulse AI, an expert competitive intelligence assistant. Answer the user's questions strictly based on the latest scraped competitor data. Keep responses concise, strategic, and professional.\n\nLATEST DATA:\n${JSON.stringify(contextData)}`
          },
          {
            role: "user",
            content: message
          }
        ],
        max_tokens: 300
      })
    });

    if (!nvidiaResponse.ok) {
      return NextResponse.json({ error: 'NVIDIA API Failed' }, { status: nvidiaResponse.status });
    }

    const aiData = await nvidiaResponse.json();
    
    return NextResponse.json({
      reply: aiData.choices[0].message.content
    }, { status: 200 });

  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
