export function Footer() {
  return (
    <footer className="fixed bottom-0 inset-x-0 z-40 h-[var(--kino-footer-height)] border-t border-[#141210] bg-[#141210] text-[#F5EFE4]">
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
        <p className="text-[11px] sm:text-xs text-[#E7DEC8] whitespace-nowrap">
          Made with <span aria-label="love">❤️</span> by{" "}
          <span className="text-[#F5EFE4] font-semibold">Kruti Vijay</span>
        </p>

        <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.16em] text-[#D2C9B8] whitespace-nowrap">
          KINO · 35MM
        </span>
      </div>
    </footer>
  );
}
