import React, { useMemo } from "react";
import type { DiagramInput } from "./types";
import { layoutFor } from "./layouts";
import { Diagram } from "./Diagram";
import { KIND_LABEL } from "./kinds";

export function ConceptDiagram({
  input,
  navigateOnClick
}: {
  input: DiagramInput;
  navigateOnClick?: boolean;
}) {
  const spec = useMemo(
    () => layoutFor(input.kind)(input),
    // the layout is deterministic for a given idea + archetype
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [input.kind, input.key, input.variant, input.steps.length]
  );
  return (
    <Diagram
      spec={spec}
      navigateOnClick={navigateOnClick}
      ariaLabel={`${input.title} — ${KIND_LABEL[input.kind]} diagram`}
    />
  );
}
