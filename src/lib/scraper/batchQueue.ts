import { prisma } from "../prisma";
import { scrapeUniversity, type ScrapeUniversityOutcome } from "./scrapeUniversity";

export interface BatchScrapeStatus {
  isRunning: boolean;
  total: number;
  completed: number;
  currentUniversityId: string | null;
  currentUniversityName: string | null;
  startedAt: string | null;
  finishedAt: string | null;
  results: ScrapeUniversityOutcome[];
}

const globalForBatch = globalThis as unknown as {
  batchScrapeStatus?: BatchScrapeStatus;
};

function getState(): BatchScrapeStatus {
  if (!globalForBatch.batchScrapeStatus) {
    globalForBatch.batchScrapeStatus = {
      isRunning: false,
      total: 0,
      completed: 0,
      currentUniversityId: null,
      currentUniversityName: null,
      startedAt: null,
      finishedAt: null,
      results: [],
    };
  }
  return globalForBatch.batchScrapeStatus;
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function getBatchStatus(): BatchScrapeStatus {
  return { ...getState() };
}

export async function startBatchScrape(): Promise<BatchScrapeStatus> {
  const state = getState();
  if (state.isRunning) {
    return getBatchStatus();
  }

  const universities = await prisma.university.findMany({
    orderBy: { nameEn: "asc" },
    select: { id: true, nameEn: true },
  });

  state.isRunning = true;
  state.total = universities.length;
  state.completed = 0;
  state.currentUniversityId = null;
  state.currentUniversityName = null;
  state.startedAt = new Date().toISOString();
  state.finishedAt = null;
  state.results = [];

  // Run sequentially in background with 2.5s rate-limit delay
  void (async () => {
    try {
      for (let i = 0; i < universities.length; i++) {
        const uni = universities[i];
        state.currentUniversityId = uni.id;
        state.currentUniversityName = uni.nameEn;

        const outcome = await scrapeUniversity(uni.id);
        state.results.push(outcome);
        state.completed += 1;

        if (i < universities.length - 1) {
          await sleep(2500);
        }
      }
    } finally {
      state.isRunning = false;
      state.currentUniversityId = null;
      state.currentUniversityName = null;
      state.finishedAt = new Date().toISOString();
    }
  })();

  return getBatchStatus();
}
