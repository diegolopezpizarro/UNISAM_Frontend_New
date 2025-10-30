import { MatchBadge } from "../MatchBadge";

export default function MatchBadgeExample() {
  return (
    <div className="flex flex-col gap-8 p-6 items-center">
      <MatchBadge percentage={87} size="lg" />
      <MatchBadge percentage={65} size="md" />
      <MatchBadge percentage={42} size="sm" />
    </div>
  );
}
