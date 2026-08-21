import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'pulsewatch-super-secret-key-2026';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // In a real application, you would validate the user's credentials against a database here.
    // For this demo, we accept any login.
    
    // Create JWT
    const token = jwt.sign(
      { 
        email: body.email || 'demo@pulsewatch.com', 
        role: 'admin',
        userId: 'usr_123456789'
      }, 
      JWT_SECRET, 
      { expiresIn: '7d' } // Expires in 7 days
    );

    // Create the response
    const response = NextResponse.json({ success: true, message: 'Authenticated successfully' }, { status: 200 });
    
    // Set HTTP-only cookie with the JWT
    response.cookies.set({
      name: 'pulsewatch_token',
      value: token,
      httpOnly: true,
      path: '/',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24 * 7, // 1 week in seconds
      sameSite: 'lax',
    });

    return response;
  } catch (error) {
    console.error('Auth error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
