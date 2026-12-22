import Home from "./components/Home";

export default function App() {
  return (
    <div className="relative min-h-screen w-full text-foreground">
      {/* Fixed Studio Archival Paper Backdrop (Dot Grid + Warm Vignette + Subtle Grain) */}
      <div
        aria-hidden="true"
        className="studio-paper-bg fixed inset-0 z-0 pointer-events-none"
      >
        <div className="studio-paper-grain absolute inset-0" />
      </div>

      <main className="relative z-10 min-h-screen w-full">
        <Home />
      </main>
    </div>
  );
}
