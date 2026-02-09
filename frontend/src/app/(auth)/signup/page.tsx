// Sign up page

import type { Metadata } from "next"
import SignUpForm from "@/components/auth/SignUpForm"

export const metadata: Metadata = {
  title: "Sign Up | Task Manager",
  description: "Create a new account",
}

export default function SignUpPage() {
  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Animated background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 left-0 w-96 h-96 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-pink-200 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob animation-delay-2000"></div>
      </div>

      <div className="max-w-md w-full space-y-8 relative z-10">
        <div className="text-center">
          <div className="inline-block">
            <div className="flex items-center justify-center w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl shadow-lg mb-4 mx-auto transform hover:rotate-12 transition-transform duration-300">
              <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
              </svg>
            </div>
          </div>
          <h2 className="text-4xl font-extrabold">
            <span className="gradient-text">Get Started</span>
          </h2>
          <p className="mt-3 text-base text-gray-600 font-medium">
            Create your account and start organizing
          </p>
        </div>
        <div className="mt-8 bg-white/90 backdrop-blur-sm py-8 px-6 shadow-2xl rounded-2xl border border-gray-100">
          <SignUpForm />
        </div>
      </div>
    </div>
  )
}
