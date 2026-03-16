export default function AdminFooter() {
  return (
    <footer className="border-t border-white/10 bg-black/10 backdrop-blur">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-white/70">
        <div>© {new Date().getFullYear()} Chand Tailor Admin</div>
        <div className="text-white/50">Manage products • analytics • settings</div>
      </div>
    </footer>
  );
}