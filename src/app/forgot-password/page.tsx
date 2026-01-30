'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardBody } from '@/components/ui/card';
import { toast } from '@/components/ui/toast';
import { forgotPassword } from '@/lib/api/auth';

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email) {
      toast.error('Please enter your email address');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast.error('Please enter a valid email address');
      return;
    }

    setIsLoading(true);
    try {
      await forgotPassword({ email });
      setIsSubmitted(true);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to send reset email');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <Card>
          <CardBody className="p-8">
            <div className="mb-6 text-center">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Forgot Your Password?
              </h1>
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                {isSubmitted
                  ? 'Check your email for reset instructions'
                  : 'Enter your email address and we\'ll send you a link to reset your password'}
              </p>
            </div>

            {isSubmitted ? (
              <div className="space-y-4">
                <div className="flex items-center justify-center rounded-full bg-green-100 p-4 dark:bg-green-900/30">
                  <svg className="h-12 w-12 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <div className="rounded-lg bg-green-50 p-4 text-center dark:bg-green-900/20">
                  <p className="text-sm font-medium text-green-900 dark:text-green-100">
                    Email sent successfully!
                  </p>
                  <p className="mt-1 text-xs text-green-700 dark:text-green-300">
                    We've sent a password reset link to <strong>{email}</strong>
                  </p>
                </div>
                <div className="text-center text-sm text-gray-600 dark:text-gray-400">
                  <p>Didn't receive the email?</p>
                  <button
                    onClick={() => setIsSubmitted(false)}
                    className="font-medium text-primary hover:underline"
                    disabled={isLoading}
                  >
                    Resend email
                  </button>
                </div>
                <div className="pt-4 text-center">
                  <Link href="/signin">
                    <Button variant="outline" fullWidth>
                      Back to Sign In
                    </Button>
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                  label="Email Address"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  helperText="We'll send a reset link to this email"
                />

                <Button
                  type="submit"
                  size="lg"
                  fullWidth
                  isLoading={isLoading}
                  disabled={isLoading}
                >
                  Send Reset Link
                </Button>

                <div className="text-center text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Remember your password? </span>
                  <Link href="/signin" className="font-medium text-primary hover:underline">
                    Sign In
                  </Link>
                </div>
              </form>
            )}
          </CardBody>
        </Card>

        <div className="mt-6 text-center text-xs text-gray-500 dark:text-gray-400">
          <Link href="/shop" className="hover:text-primary">
            ← Back to Store
          </Link>
        </div>
      </div>
    </div>
  );
}
