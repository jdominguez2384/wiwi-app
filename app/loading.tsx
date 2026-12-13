import { WiwiMark } from "../components/WiwiMark";
export default function Loading() {
  return (
    <main className="flex min-h-dvh items-center justify-center">
      <div className="brand" role="status">
        <WiwiMark className="street-mark motion-safe:animate-pulse" />
        <span>WIWI</span>
      </div>
    </main>
  );
}
