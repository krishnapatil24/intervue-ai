
import "server-only";

import {
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";

import type { InterviewEvaluation } from "./evaluation.types";

const dataDirectory = path.join(process.cwd(), ".data");
const dataFile = path.join(dataDirectory, "evaluations.json");

function readEvaluations(): InterviewEvaluation[] {
  if (!existsSync(dataFile)) {
    return [];
  }

  try {
    const content = readFileSync(dataFile, "utf-8");

    const evaluations = JSON.parse(content) as InterviewEvaluation[];

    return evaluations.map((evaluation) => ({
      ...evaluation,
      createdAt: new Date(evaluation.createdAt),
      updatedAt: new Date(evaluation.updatedAt),
    }));
  } catch (error) {
    console.error("Failed to read evaluations:", error);
    throw new Error("Could not read saved evaluations.");
  }
}

function writeEvaluations(
  evaluations: InterviewEvaluation[]
): void {
  mkdirSync(dataDirectory, { recursive: true });

  writeFileSync(
    dataFile,
    JSON.stringify(evaluations, null, 2),
    "utf-8"
  );
}

export function saveEvaluation(
  evaluation: InterviewEvaluation
): InterviewEvaluation {
  const evaluations = readEvaluations();

  const existingIndex = evaluations.findIndex(
    (item) => item.sessionId === evaluation.sessionId
  );

  if (existingIndex >= 0) {
    evaluations[existingIndex] = evaluation;
  } else {
    evaluations.push(evaluation);
  }

  writeEvaluations(evaluations);

  console.log(
    "[Evaluation Repository] SAVED:",
    evaluation.sessionId
  );

  console.log(
    "[Evaluation Repository] STORE SIZE:",
    evaluations.length
  );

  return evaluation;
}

export function findEvaluationBySessionId(
  sessionId: string
): InterviewEvaluation | undefined {
  const evaluations = readEvaluations();

  const evaluation = evaluations.find(
    (item) => item.sessionId === sessionId
  );

  console.log("[Evaluation Repository] LOOKUP:", sessionId);
  console.log("[Evaluation Repository] FOUND:", Boolean(evaluation));
  console.log("[Evaluation Repository] STORE SIZE:", evaluations.length);

  return evaluation;
}

export function evaluationExists(sessionId: string): boolean {
  const evaluations = readEvaluations();

  return evaluations.some(
    (item) => item.sessionId === sessionId
  );
}


export function findAllEvaluations(): InterviewEvaluation[] {
  const evaluations = readEvaluations();

  return evaluations.sort(
    (a, b) =>
      b.createdAt.getTime() - a.createdAt.getTime()
  );
}

