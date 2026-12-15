import { NextResponse } from "next/server";

import { findAllSessionsByUserId } from "../../../features/interview/session.repository";
import { findAllEvaluations } from "../../../features/evaluation/evaluation.repository";
import { getCurrentUser } from "../../../features/auth/auth.service";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Authentication required." },
        { status: 401 }
      );
    }

    const sessions = await findAllSessionsByUserId(user._id);

    const sessionIds = new Set(
      sessions.map((session) => session._id)
    );

    const allEvaluations = await findAllEvaluations();

    const evaluations = allEvaluations.filter((evaluation) =>
      sessionIds.has(evaluation.sessionId)
    );

    const evaluationMap = new Map(
      evaluations.map((evaluation) => [
        evaluation.sessionId,
        evaluation,
      ])
    );

    const data = sessions.map((session) => {
      const evaluation = evaluationMap.get(session._id);

      return {
        _id: session._id,
        sessionId: session._id,
        interviewId: session.interviewId,
        configuration: session.configuration,
        status: session.status,
        createdAt: session.createdAt,
        updatedAt: session.updatedAt,
        startedAt: session.startedAt,
        completedAt: session.completedAt,
        cancelledAt: session.cancelledAt,
        overallScore: evaluation?.overallScore ?? null,
        evaluationStatus: evaluation?.status ?? null,
        evaluation: evaluation?.evaluation ?? null,
      };
    });

    const validEvaluations = evaluations.filter(
      (item) =>
        item.status === "completed" &&
        !item.evaluation.insufficientData
    );

    const averageScore =
      validEvaluations.length > 0
        ? Number(
            (
              validEvaluations.reduce(
                (total, item) => total + item.overallScore,
                0
              ) / validEvaluations.length
            ).toFixed(1)
          )
        : null;

    return NextResponse.json({
      success: true,
      count: data.length,
      data,
      stats: {
        totalInterviews: sessions.length,
        completedInterviews: sessions.filter(
          (session) => session.status === "completed"
        ).length,
        inProgressInterviews: sessions.filter(
          (session) => session.status === "in_progress"
        ).length,
        averageScore,
      },
    });
  } catch (error) {
    console.error("[History API] Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch interview history.",
      },
      { status: 500 }
    );
  }
}