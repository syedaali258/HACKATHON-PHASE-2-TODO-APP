import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-black text-white">
      {/* Navbar */}
      <nav className="flex justify-between items-center px-10 py-6">
        <div className="text-2xl font-bold">TodoApp</div>
        <div className="flex gap-4">
          <Link
            href="/signin"
            className="text-white hover:text-gray-300 transition font-semibold"
          >
            Sign In
          </Link>
          <Link
            href="/signup"
            className="bg-white text-black px-4 py-2 rounded-lg font-semibold hover:bg-gray-200 transition"
          >
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="text-center pt-20 px-6">
        <h1 className="text-5xl font-bold mb-6">
          Manage Your Tasks Easily
        </h1>
        <p className="text-gray-400 mb-8">
          Stay organized and productive with our modern Todo App.
        </p>

        <div className="flex justify-center gap-4">
          <Link
            href="/signup"
            className="bg-white text-black px-6 py-3 rounded-lg font-semibold hover:bg-gray-200 transition"
          >
            Get Started Free
          </Link>

          <Link
            href="/signin"
            className="border border-white px-6 py-3 rounded-lg font-semibold hover:bg-white hover:text-black transition"
          >
            Sign In
          </Link>
        </div>
      </div>

      {/* Features Section */}
      <div className="grid md:grid-cols-3 gap-6 px-10 mt-24 pb-24">
        <div className="bg-white text-black p-6 rounded-xl">
          <h3 className="text-xl font-bold mb-2">Easy Task Creation</h3>
          <p className="text-gray-600">
            Quickly add new tasks and manage them easily.
          </p>
        </div>

        <div className="bg-white text-black p-6 rounded-xl">
          <h3 className="text-xl font-bold mb-2">Responsive Design</h3>
          <p className="text-gray-600">
            Works perfectly on desktop, tablet, and mobile.
          </p>
        </div>

        <div className="bg-white text-black p-6 rounded-xl">
          <h3 className="text-xl font-bold mb-2">Secure & Private</h3>
          <p className="text-gray-600">
            Your tasks are secure and protected.
          </p>
        </div>
      </div>
    </div>
  );
}