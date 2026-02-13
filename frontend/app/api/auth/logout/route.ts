// app/api/auth/logout/route.ts
import { NextRequest } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    // For logout, we just need to clear the session on the frontend
    // The backend doesn't need to be called for JWT-based auth
    
    return new Response(JSON.stringify({ message: 'Logged out successfully' }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  } catch (error) {
    console.error('Logout API error:', error);
    return new Response(
      JSON.stringify({ message: 'Internal server error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}