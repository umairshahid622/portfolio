import LetterRevealHeading from "./components/LetterRevealHeading";

export default function App() {
  return (
    <main className="min-h-screen w-full bg-background text-foreground flex items-center justify-center px-6 overflow-hidden select-none">
      <LetterRevealHeading
        text="Portfolio."
        accentColor="orange"
        className="font-display font-normal text-[clamp(3.75rem,13vw,13rem)] tracking-[0.02em] leading-none"
      />
    </main>
  );
}
