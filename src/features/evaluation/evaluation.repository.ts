
import "server-only";

import clientPromise from "../../lib/mongodb";
import type { InterviewEvaluation } from "./evaluation.types";

async function getEvaluationsCollection() {
  const client = await clientPromise;

  return client
    .db("intervue_ai")
    .collection<InterviewEvaluation>("evaluations");
}

export async function saveEvaluation(
  evaluation: InterviewEvaluation
): Promise<InterviewEvaluation> {
  const collection = await getEvaluationsCollection();

  await collection.updateOne(
    { sessionId: evaluation.sessionId },
    {
      $set: {
        interviewId: evaluation.interviewId,
        overallScore: evaluation.overallScore,
        evaluation: evaluation.evaluation,
        status: evaluation.status,
        updatedAt: evaluation.updatedAt,
      },
      $setOnInsert: {
        _id: evaluation._id,
        createdAt: evaluation.createdAt,
      },
    },
    { upsert: true }
  );

  const savedEvaluation = await collection.findOne({
    sessionId: evaluation.sessionId,
  });

  if (!savedEvaluation) {
    throw new Error("Failed to retrieve saved evaluation.");
  }

  return savedEvaluation;
}

export async function findEvaluationBySessionId(
  sessionId: string
): Promise<InterviewEvaluation | null> {
  const collection = await getEvaluationsCollection();

  return collection.findOne({ sessionId });
}

export async function evaluationExists(
  sessionId: string
): Promise<boolean> {
  const collection = await getEvaluationsCollection();

  const evaluation = await collection.findOne(
    { sessionId },
    { projection: { _id: 1 } }
  );

  return Boolean(evaluation);
}

export async function findAllEvaluations(): Promise<
  InterviewEvaluation[]
> {
  const collection = await getEvaluationsCollection();

  return collection
    .find({})
    .sort({ createdAt: -1 })
    .toArray();
}
