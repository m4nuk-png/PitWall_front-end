import { CalendarClock, CheckCircle2, Radio } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { rotuloStatus } from "@/lib/format";
import type { StatusCorrida } from "@/lib/types";

export function StatusCorridaBadge({ status }: { status: StatusCorrida }) {
  if (status === "EM_ANDAMENTO") {
    return (
      <Badge variant="live">
        <Radio className="animate-pulse" />
        {rotuloStatus[status]}
      </Badge>
    );
  }
  if (status === "FINALIZADA") {
    return (
      <Badge variant="success">
        <CheckCircle2 />
        {rotuloStatus[status]}
      </Badge>
    );
  }
  return (
    <Badge variant="secondary">
      <CalendarClock />
      {rotuloStatus[status]}
    </Badge>
  );
}
