// app/api/auth/register/route.ts
import { NextRequest } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, password } = body;

    // Proxy the request to the backend API
    const backendResponse = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || process.env.BACKEND_API_URL || 'https://ahsan350-todo.hf.space'}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name, email, password }),
    });

    // Check if the backend response has content before parsing JSON
    const contentType = backendResponse.headers.get('content-type');
    let data;

    if (contentType && contentType.includes('application/json')) {
      data = await backendResponse.json();
    } else {
      // If it's not JSON, return the text content
      const text = await backendResponse.text();
      try {
        data = JSON.parse(text);
      } catch {
        // If it's not valid JSON, wrap it in an error object
        data = { message: text || 'Unknown error occurred' };
      }
    }

    return new Response(JSON.stringify(data), {
      status: backendResponse.status,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  } catch (error) {
    console.error('Registration API error:', error);
    return new Response(
      JSON.stringify({ message: 'Internal server error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}