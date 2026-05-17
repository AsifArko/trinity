import { advanceFactoryPipelines, createAgentFromSpec } from "@trinity/factory";
import { canRunAutonomy, isKillSwitchActive } from "@trinity/guard";
import { runAutonomyCycle } from "@trinity/orchestrator";
import { hydrateStateMetrics } from "@trinity/shared";
import type { TrinityState } from "@trinity/shared";

export interface AutonomyTickResult {
  state: TrinityState;
  pipelinesProcessed: number;
  orchestratorRan: boolean;
  agentCreated: boolean;
  halted: boolean;
  reason?: string;
}

function shouldRunOrchestrator(state: TrinityState): boolean {
  return Date.now() >= new Date(state.orchestrator.nextRunAt).getTime();
}

export async function runAutonomyTick(
  state: TrinityState,
): Promise<AutonomyTickResult> {
  if (isKillSwitchActive(state)) {
    return {
      state: hydrateStateMetrics({
        ...state,
        orchestrator: { ...state.orchestrator, isRunning: false },
      }),
      pipelinesProcessed: 0,
      orchestratorRan: false,
      agentCreated: false,
      halted: true,
      reason: "kill_switch",
    };
  }

  if (!canRunAutonomy(state)) {
    return {
      state: hydrateStateMetrics({
        ...state,
        orchestrator: { ...state.orchestrator, isRunning: false },
      }),
      pipelinesProcessed: 0,
      orchestratorRan: false,
      agentCreated: false,
      halted: true,
      reason: "budget_exhausted",
    };
  }

  const pipelineBefore = state.pipeline.length;
  let next = advanceFactoryPipelines(state);
  const pipelinesProcessed = Math.max(0, pipelineBefore - next.pipeline.length);

  let orchestratorRan = false;
  let agentCreated = false;

  if (shouldRunOrchestrator(next)) {
    try {
      const { status, result } = await runAutonomyCycle(next);
      next = { ...next, orchestrator: status, lastRun: result };
      orchestratorRan = true;

      const top = result.opportunities[0];
      if (
        top &&
        top.score >= 80 &&
        next.pipeline.length < 3 &&
        process.env.TRINITY_AUTO_CREATE_AGENTS !== "false"
      ) {
        const exists = next.agents.some(
          (a) => a.name.toLowerCase() === top.title.toLowerCase(),
        );
        if (!exists) {
          const created = await createAgentFromSpec({
            name: top.title,
            description: top.problem,
            templateType: "chat",
          });
          if (created.ok && created.agent && created.spec && created.listing) {
            next = {
              ...next,
              agents: [...next.agents, created.agent],
              agentSpecs: [...next.agentSpecs, created.spec],
              pipeline: [...next.pipeline, created.pipelineItem!],
              listings: [...next.listings, created.listing],
            };
            agentCreated = true;
          }
        }
      }
    } catch {
      next = {
        ...next,
        orchestrator: { ...state.orchestrator, isRunning: false },
      };
    }
  }

  next = hydrateStateMetrics(next);

  return {
    state: next,
    pipelinesProcessed,
    orchestratorRan,
    agentCreated,
    halted: false,
  };
}
