// app/api/tasks/[id]/complete/route.ts
import { NextRequest } from 'next/server';
import { headers } from 'next/headers';

// Helper function to decode JWT token and extract user ID
function getUserIdFromToken(token: string): string | null {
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

    // Convert to string to ensure consistency
    return String(userId);
  } catch (error) {
    console.error('Error decoding JWT token:', error);
    return null;
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    // Await the params promise to get the actual parameters
    const resolvedParams = await params;
    const id = resolvedParams.id;

    const headersList = await headers();
    const authHeader = headersList.get('authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ message: 'Authorization header is required' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const userId = getUserIdFromToken(authHeader);
    if (!userId) {
      return new Response(
        JSON.stringify({ message: 'Invalid or malformed token' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const url = new URL(request.url);
    const completedParam = url.searchParams.get('completed');

    // Proxy the request to the backend API
    const backendBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || process.env.BACKEND_API_URL || 'https://ahsan350-todo.hf.space';
    console.log(`Proxying request to backend: ${backendBaseUrl}/api/${userId}/tasks/${id}/complete?completed=${completedParam}`);

    const backendResponse = await fetch(`${backendBaseUrl}/api/${userId}/tasks/${id}/complete?completed=${completedParam}`, {
      method: 'PATCH',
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
    console.error('Update task completion API error:', error);
    return new Response(
      JSON.stringify({ message: 'Internal server error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}