import React from "react";
import { TurnLoopLab } from "./TurnLoopLab";
import { ProviderLab } from "./ProviderLab";
import { ToolLab } from "./ToolLab";
import { PromptLab } from "./PromptLab";
import { ContextLab } from "./ContextLab";
import { CacheLab } from "./CacheLab";
import { SafetyLab } from "./SafetyLab";
import { StateLab } from "./StateLab";
import { SubagentLab } from "./SubagentLab";
import { PlatformLab } from "./PlatformLab";

export function StageLab({ stage }: { stage: string }) {
  switch (stage) {
    case "loop":
      return <TurnLoopLab />;
    case "model-interface":
      return <ProviderLab />;
    case "tools":
      return <ToolLab />;
    case "prompting":
      return <PromptLab />;
    case "context":
      return <ContextLab />;
    case "caching":
      return <CacheLab />;
    case "safety":
      return <SafetyLab />;
    case "state":
      return <StateLab />;
    case "subagents":
      return <SubagentLab />;
    case "platform":
      return <PlatformLab />;
    default:
      return null;
  }
}
