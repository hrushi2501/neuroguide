import { PanicButton } from "../PanicButton";

export default function PanicButtonExample() {
  return (
    <div className="p-6 h-64 relative">
      <p className="text-muted-foreground">Panic button appears in bottom-right corner</p>
      <PanicButton onClick={() => console.log("Panic button clicked")} />
    </div>
  );
}
