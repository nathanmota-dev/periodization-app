import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { headersMock, navigationMock } = vi.hoisted(() => ({
  headersMock: {
    headers: vi.fn(),
  },
  navigationMock: {
    redirect: vi.fn((path: string) => {
      throw new Error(`redirect:${path}`);
    }),
    useRouter: vi.fn(() => ({
      push: vi.fn(),
      refresh: vi.fn(),
    })),
  },
}));

vi.mock("next/headers", () => headersMock);

vi.mock("next/navigation", () => navigationMock);

import Workouts from "./page";

const workoutTemplatesPayload = {
  activeSession: {
    sessionId: "session_1",
    templateName: "Lower A",
    completedExerciseCount: 3,
    totalExerciseCount: 6,
  },
  templates: [
    {
      id: "template_1",
      slug: "lower-a",
      name: "Lower A",
      focus: "Foco em Quadríceps",
      exerciseCount: 6,
      estimatedDurationMinutes: 65,
      lastValidSetCount: 18,
    },
    {
      id: "template_2",
      slug: "upper-a",
      name: "Upper A",
      focus: "Peito & Costas",
      exerciseCount: 7,
      estimatedDurationMinutes: 70,
    },
  ],
};

function mockRequestHeaders() {
  headersMock.headers.mockResolvedValue({
    get: (key: string) => {
      const values: Record<string, string> = {
        cookie: "next-auth.session-token=session_1",
        host: "localhost",
        "x-forwarded-proto": "http",
      };

      return values[key] ?? null;
    },
  });
}

function mockFetchResponse(body: unknown, init?: ResponseInit) {
  vi.mocked(fetch).mockResolvedValue(
    new Response(JSON.stringify(body), {
      headers: {
        "content-type": "application/json",
      },
      status: 200,
      ...init,
    }),
  );
}

describe("Workouts page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal("fetch", vi.fn());
    mockRequestHeaders();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("loads workout templates from the API", async () => {
    mockFetchResponse(workoutTemplatesPayload);

    const result = await Workouts();
    const html = renderToStaticMarkup(result);

    expect(html).toContain("Lower A");
    expect(html).toContain("3 de 6 exercícios iniciados");
    expect(html).toContain("18 séries");
    expect(html).toContain("Sem histórico");
    expect(html).toContain("/workouts/template_1");
    expect(fetch).toHaveBeenCalledWith(
      "http://localhost/api/workout-templates",
      {
        cache: "no-store",
        headers: {
          cookie: "next-auth.session-token=session_1",
        },
      },
    );
    expect(navigationMock.redirect).not.toHaveBeenCalled();
  });

  it("renders an empty state when there are no templates", async () => {
    mockFetchResponse({
      activeSession: null,
      templates: [],
    });

    const result = await Workouts();
    const html = renderToStaticMarkup(result);

    expect(html).toContain("Nenhum treino criado");
    expect(html).not.toContain("Em progresso");
  });

  it("redirects when the workout templates API returns unauthorized", async () => {
    mockFetchResponse(
      {
        error: {
          code: "AUTH_REQUIRED",
          message: "Authentication required.",
        },
      },
      { status: 401 },
    );

    await expect(Workouts()).rejects.toThrow("redirect:/");

    expect(navigationMock.redirect).toHaveBeenCalledWith("/");
  });
});
