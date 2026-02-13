// app/api/tasks/route.ts
import { NextRequest } from 'next/server';
import { headers } from 'next/headers';

// Helper function to decode JWT token and extract user information
function getUserInfoFromToken(token: string): { userId: string, email: string | null, name: string | null } | null {
  try {
    // Remove 'Bearer ' prefix if present
    const jwtToken = token.startsWith('Bearer ') ? token.substring(7) : token;

    // Split the JWT token into parts
    const parts = jwtToken.split('.');
    if (parts.length !== 3) {
      console.error('Invalid JWT token format');
      return null;
    }

    // Decode the payload (second part)
    const payload = parts[1];
    // Add padding if needed
    const paddedPayload = payload + '='.repeat((4 - payload.length % 4) % 4);
    const decodedPayload = atob(paddedPayload);
    const payloadObj = JSON.parse(decodedPayload);

    // Extract the user ID from multiple possible fields
    // Try different common field names for user ID
    const userId = payloadObj.sub ||
                   payloadObj.userId ||
                   payloadObj.user_id ||
                   payloadObj.id ||
                   payloadObj.user;

    if (userId === undefined || userId === null) {
      console.error('No user ID found in token payload:', Object.keys(payloadObj));
      return null;
    }

    // Extract other user information
    const email = payloadObj.email || payloadObj.email_address || null;
    const name = payloadObj.name || payloadObj.full_name || payloadObj.user_name || null;

    // Return user info
    return {
      userId: String(userId),
      email: email,
      name: name
    };
  } catch (error) {
    console.error('Error decoding JWT token:', error);
    return null;
  }
}

export async function GET(request: NextRequest) {
  try {
    // Get the auth token from headers
    const headersList = await headers();
    const authHeader = headersList.get('authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ message: 'Authorization header is required' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const userInfo = getUserInfoFromToken(authHeader);
    if (!userInfo) {
      return new Response(
        JSON.stringify({ message: 'Invalid or malformed token' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const userId = userInfo.userId;
    console.log(`Fetching tasks for user ID: ${userId}`);

    // Proxy the request to the backend API
    const backendBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || process.env.BACKEND_API_URL || 'https://ahsan350-todo.hf.space';
    console.log(`Proxying request to backend: ${backendBaseUrl}/api/${userId}/tasks`);

    const backendResponse = await fetch(`${backendBaseUrl}/api/${userId}/tasks`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': authHeader,
      },
    });

    // Check if backend responded successfully
    if (!backendResponse.ok) {
      const errorData = await backendResponse.text();
      console.error(`Backend API error (${backendResponse.status}):`, errorData);
      return new Response(
        JSON.stringify({
          message: `Backend API error: ${backendResponse.status} - ${errorData || backendResponse.statusText}`
        }),
        {
          status: backendResponse.status,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    const data = await backendResponse.json();

    return new Response(JSON.stringify(data), {
      status: backendResponse.status,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  } catch (error) {
    console.error('Get tasks API error:', error);
    return new Response(
      JSON.stringify({ message: 'Internal server error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    // Get the auth token from headers
    const headersList = await headers();
    const authHeader = headersList.get('authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ message: 'Authorization header is required' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const userInfo = getUserInfoFromToken(authHeader);
    if (!userInfo) {
      return new Response(
        JSON.stringify({ message: 'Invalid or malformed token' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const userId = userInfo.userId;
    console.log(`Creating task for user ID: ${userId} (email: ${userInfo.email})`);

    const body = await request.json();

    console.log(`Attempting to create task for user: ${userId}`, body);

    // Proxy the request to the backend API
    const backendBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || process.env.BACKEND_API_URL || 'https://ahsan350-todo.hf.space';
    console.log(`Proxying request to backend: ${backendBaseUrl}/api/${userId}/tasks`);

    const backendResponse = await fetch(`${backendBaseUrl}/api/${userId}/tasks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': authHeader,
      },
      body: JSON.stringify(body),
    });

    // Check if backend responded successfully
    if (!backendResponse.ok) {
      const errorData = await backendResponse.text();
      console.error(`Backend API error (${backendResponse.status}):`, errorData);
      return new Response(
        JSON.stringify({
          message: `Backend API error: ${backendResponse.status} - ${errorData || backendResponse.statusText}`
        }),
        {
          status: backendResponse.status,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    const data = await backendResponse.json();
    console.log('Task created successfully:', data);

    return new Response(JSON.stringify(data), {
      status: backendResponse.status,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  } catch (error) {
    console.error('Create task API error:', error);
    return new Response(
      JSON.stringify({
        message: 'Internal server error',
        error: error instanceof Error ? error.message : 'Unknown error'
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}