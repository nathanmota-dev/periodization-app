import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { navigationMock, sessionsServiceMock } = vi.hoisted(() => ({
  navigationMock: {
    redirect: vi.fn((path: string) => {
      throw new Error(`redirect:${path}`);
    }),
    useRouter: vi.fn(() => ({
      push: vi.fn(),
      refresh: vi.fn(),
    })),
  },
  sessionsServiceMock: {
    listWorkoutSessions: vi.fn(),
  },
}));

vi.mock("next/navigation", () => navigationMock);
vi.mock("@/lib/workouts/workout-sessions.service", () => sessionsServiceMock);

import History from "./page";

describe("History page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("loads completed workout sessions using the requested period", async () => {
    sessionsServiceMock.listWorkoutSessions.mockResolvedValue({
      summary: {
        workoutsInPeriod: 3,
        validSetsInPeriod: 48,
        prsInPeriod: 2,
      },
      sessions: [
        {
          id: "session_1",
          templateName: "Lower A",
          focus: "Quadriceps",
          completedAt: "2026-06-15T18:00:00.000Z",
          dateLabel: "Hoje",
          durationMinutes: 68,
          validSetCount: 18,
          prCount: 2,
        },
      ],
    });

    const result = await History({
      searchParams: Promise.resolve({ period: "30d" }),
    });
    const html = renderToStaticMarkup(result);

    expect(html).toContain("Histórico");
    expect(html).toContain("Lower A");
    expect(html).toContain("/history/session_1");
    expect(sessionsServiceMock.listWorkoutSessions).toHaveBeenCalledWith({
      period: "30d",
    });
  });
});
