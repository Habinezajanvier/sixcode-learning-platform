import { Badge } from "@/app/components/ui/badge";

/** Only web images are shown; anything else falls back to the initial. */
function safeAvatar(url: string | null) {
  if (!url) return null;
  try {
    return ["https:", "http:"].includes(new URL(url).protocol) ? url : null;
  } catch {
    return null;
  }
}

interface ParticipantCellProps {
  standing: IContestStanding;
  isMe: boolean;
}

export function ParticipantCell({ standing, isMe }: ParticipantCellProps) {
  const name = standing.name ?? "Participant";
  const avatar = safeAvatar(standing.avatarUrl);

  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <span
        aria-hidden
        className="flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-xs font-medium"
      >
        {avatar ? (
          <img
            src={avatar}
            alt=""
            referrerPolicy="no-referrer"
            className="size-full object-cover"
          />
        ) : (
          name.charAt(0).toUpperCase()
        )}
      </span>
      <span className="truncate font-medium">{name}</span>
      {isMe && <Badge variant="secondary">You</Badge>}
      {standing.disqualified && (
        <Badge variant="destructive">Disqualified</Badge>
      )}
    </div>
  );
}
