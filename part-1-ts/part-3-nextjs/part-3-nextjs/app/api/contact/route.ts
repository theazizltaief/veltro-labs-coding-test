import { NextRequest, NextResponse } from 'next/server';

interface ContactFormData {
  name: string;
  email: string;
  message: string;
}

interface ApiError {
  field: string;
  message: string;
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  errors?: ApiError[];
  message?: string;
}

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

const rateLimitStore = new Map<string, RateLimitEntry>();

// small helper: checks if an email looks valid (basic shape check)
function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// small helper: checks and updates the rate limit notebook for this IP
function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitStore.get(ip);

  if (!entry || now > entry.resetTime) {
    rateLimitStore.set(ip, { count: 1, resetTime: now + 60 * 60 * 1000 });
    return true;
  }

  if (entry.count >= 3) {
    return false;
  }

  entry.count += 1;
  return true;
}

export async function POST(request: NextRequest): Promise<NextResponse<ApiResponse<ContactFormData>>> {
  // step 1: figure out who's asking, check they're not spamming us
  const ip = request.headers.get('x-forwarded-for') ?? 'unknown';

  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { success: false, message: 'Too many requests. Please try again later.' },
      { status: 429 }
    );
  }

  // step 2: read the submitted data
  const body = await request.json();

  // step 3: validate every field, collect all problems found
  const errors: ApiError[] = [];

  if (!body.name || body.name.length < 2 || body.name.length > 100) {
    errors.push({ field: 'name', message: 'Name must be between 2 and 100 characters' });
  }

  if (!body.email || !isValidEmail(body.email)) {
    errors.push({ field: 'email', message: 'Please provide a valid email address' });
  }

  if (!body.message || body.message.length < 10 || body.message.length > 1000) {
    errors.push({ field: 'message', message: 'Message must be between 10 and 1000 characters' });
  }

  if (errors.length > 0) {
    return NextResponse.json({ success: false, errors }, { status: 400 });
  }

  // step 4: everything checks out, "send" the email (just log it for this exercise)
  console.log('Simulating email send:', body);

  return NextResponse.json(
    { success: true, data: body, message: 'Message sent successfully' },
    { status: 200 }
  );
}