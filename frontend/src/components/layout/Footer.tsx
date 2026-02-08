export function Footer() {
  return (
    <footer className="py-8 text-center text-neutral-500 text-sm border-t border-neutral-200">
      <div className="max-w-3xl mx-auto px-6">
        <a
          href="https://www.buymeacoffee.com/stevendavis1"
          target="_blank"
          rel="noopener noreferrer"
        >
          <img
            src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png"
            alt="Buy Me A Coffee"
            className="h-[60px] w-[217px] mb-3"
          />
        </a>
        <p>&copy; {new Date().getFullYear()} Steven Davis</p>
      </div>
    </footer>
  );
}
