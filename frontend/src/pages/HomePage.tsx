export function HomePage() {
  return (
    <>
      {/* Hero Section */}
      <section
        id="hero"
        className="flex items-center justify-center min-h-screen text-center pt-16"
      >
        <div className="max-w-3xl mx-auto px-6">
          <img
            src="/headshot.jpeg"
            alt="Steven Davis"
            className="w-[280px] rounded-lg object-cover mb-6 mx-auto"
          />
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight mb-2">
            Steven Davis
          </h1>
          <p className="text-lg sm:text-xl text-neutral-500">
            Software Engineer, Builder
          </p>
        </div>
      </section>

      {/* About Section */}
      <section
        id="about"
        className="py-20 bg-white border-t border-b border-neutral-200"
      >
        <div className="max-w-3xl mx-auto px-6">
          <h2 className="text-3xl font-semibold tracking-tight mb-5">About</h2>
          <p className="text-neutral-500 text-lg max-w-xl">
            I like to build things. Software, ideas, projects — if it's
            interesting and useful, I'm probably working on it.
          </p>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20">
        <div className="max-w-3xl mx-auto px-6">
          <h2 className="text-3xl font-semibold tracking-tight mb-5">
            Contact
          </h2>
          <ul className="flex gap-6 flex-wrap list-none p-0">
            <li>
              <a
                href="https://github.com/stevendavis1"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 no-underline text-lg font-medium hover:text-blue-800 transition-colors"
              >
                GitHub
              </a>
            </li>
            <li>
              <a
                href="https://www.linkedin.com/in/steven-davis-47ba10b8/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 no-underline text-lg font-medium hover:text-blue-800 transition-colors"
              >
                LinkedIn
              </a>
            </li>
          </ul>
        </div>
      </section>
    </>
  );
}
