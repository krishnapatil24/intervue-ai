
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Vapi from "@vapi-ai/web";

type CallStatus = "idle" | "connecting" | "connected";

type TranscriptEntry = {
  role: "assistant" | "user";
  text: string;
  timestamp: string;
};

type InterviewConfiguration = {
  type: "technical" | "hr";
  difficulty: "beginner" | "intermediate" | "advanced";
  duration: 15 | 30;
  experienceLevel: "fresher";
};

type InterviewSession = {
  _id: string;
  interviewId: string;
  configuration: InterviewConfiguration;
};

type SessionApiResponse = {
  success: boolean;
  message: string;
  data: InterviewSession | null;
};

type EvaluationApiResponse = {
  success: boolean;
  message: string;
  data: unknown;
};

async function getSessionRequest(
  sessionId: string
): Promise<InterviewSession> {
  const response = await fetch(`/api/sessions/${sessionId}`);

  const result = (await response.json()) as SessionApiResponse;

  if (!response.ok || !result.success || !result.data) {
    throw new Error(result.message || "Unable to retrieve interview session.");
  }

  return result.data;
}

async function updateSessionRequest(
  sessionId: string,
  interviewId: string,
  action: "start" | "complete"
): Promise<void> {
  const response = await fetch(`/api/sessions/${sessionId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      interviewId,
      action,
    }),
  });

  const result = (await response.json()) as SessionApiResponse;

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Session update failed.");
  }
}

async function saveTranscriptRequest(
  sessionId: string,
  interviewId: string,
  transcript: TranscriptEntry[]
): Promise<void> {
  const response = await fetch(
    `/api/sessions/${sessionId}/transcript`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        interviewId,
        transcript,
      }),
    }
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Transcript saving failed.");
  }
}

async function evaluateInterviewRequest(
  sessionId: string
): Promise<void> {
  const response = await fetch("/api/evaluations", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      sessionId,
    }),
  });

  const result =
    (await response.json()) as EvaluationApiResponse;

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Interview evaluation failed."
    );
  }

  console.log("Interview evaluation completed:", result.data);
}

export default function VoiceAgent() {
  const router = useRouter();

  const vapiRef = useRef<Vapi | null>(null);

  const sessionIdRef = useRef<string | null>(null);
  const interviewIdRef = useRef<string | null>(null);

  const sessionTaskRef = useRef<Promise<void> | null>(null);

  const transcriptRef = useRef<TranscriptEntry[]>([]);
  const callEndedRef = useRef(false);

  const [status, setStatus] = useState<CallStatus>("idle");
  const [error, setError] = useState("");
  const [aiSpeaking, setAiSpeaking] = useState(false);
  const [transcript, setTranscript] = useState<TranscriptEntry[]>([]);
  const [sessionId, setSessionId] = useState("");
  const [evaluating, setEvaluating] = useState(false);

  const publicKey = process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY;
  const assistantId = process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID;

  useEffect(() => {
    if (!publicKey) {
      setError("Vapi public key is missing. Check .env.local.");
      return;
    }

    const vapi = new Vapi(publicKey);
    vapiRef.current = vapi;

    vapi.on("call-start", () => {
      console.log("Vapi call started");

      callEndedRef.current = false;

      setStatus("connected");
      setError("");
      setTranscript([]);
      setEvaluating(false);

      transcriptRef.current = [];

      const currentSessionId = sessionIdRef.current;
      const currentInterviewId = interviewIdRef.current;

      if (!currentSessionId || !currentInterviewId) {
        setError("Interview session information is missing.");
        return;
      }

      // Start the existing session. Do not create another session.
      const task = updateSessionRequest(
        currentSessionId,
        currentInterviewId,
        "start"
      ).then(() => {
        console.log("Interview session started:", currentSessionId);
      });

      sessionTaskRef.current = task;

      task.catch((err) => {
        console.error("Session start failed:", err);

        setError(
          err instanceof Error
            ? `Session error: ${err.message}`
            : "Could not start interview session."
        );
      });
    });

    vapi.on("call-end", async () => {
      console.log("Vapi call ended");

      if (callEndedRef.current) {
        return;
      }

      callEndedRef.current = true;

      setStatus("idle");
      setAiSpeaking(false);

      const currentSessionId = sessionIdRef.current;
      const currentInterviewId = interviewIdRef.current;

      if (!currentSessionId || !currentInterviewId) {
        setError("Interview session information is missing.");
        return;
      }

      // Wait for the session-start request to finish.
      try {
        if (sessionTaskRef.current) {
          await sessionTaskRef.current;
        }
      } catch {
        setError("Could not start the interview session.");
        return;
      }

      // STEP 1: Save transcript.
      try {
        await saveTranscriptRequest(
          currentSessionId,
          currentInterviewId,
          transcriptRef.current
        );

        console.log("Transcript saved successfully.");
      } catch (err) {
        console.error("Transcript saving failed:", err);

        setError(
          err instanceof Error
            ? `Transcript saving error: ${err.message}`
            : "Could not save interview transcript."
        );

        return;
      }

      // STEP 2: Complete session.
      try {
        await updateSessionRequest(
          currentSessionId,
          currentInterviewId,
          "complete"
        );

        console.log("Interview session completed.");
      } catch (err) {
        console.error("Session completion failed:", err);

        setError(
          err instanceof Error
            ? `Session completion error: ${err.message}`
            : "Could not complete interview session."
        );

        return;
      }

      // STEP 3: Generate Gemini evaluation.
      try {
        setEvaluating(true);
        setError("");

        await evaluateInterviewRequest(currentSessionId);

        console.log("Evaluation saved successfully.");

        // STEP 4: Navigate to evaluation results.
        router.push(`/evaluations/${currentSessionId}`);
      } catch (err) {
        console.error("Evaluation failed:", err);

        setEvaluating(false);

        setError(
          err instanceof Error
            ? `Evaluation error: ${err.message}`
            : "Could not generate interview evaluation."
        );
      }
    });

    vapi.on("speech-start", () => setAiSpeaking(true));
    vapi.on("speech-end", () => setAiSpeaking(false));

    vapi.on("message", (message) => {
      if (
        message.type === "transcript" &&
        message.transcriptType === "final" &&
        (message.role === "assistant" || message.role === "user") &&
        typeof message.transcript === "string"
      ) {
        const entry: TranscriptEntry = {
          role: message.role,
          text: message.transcript,
          timestamp: new Date().toISOString(),
        };

        const updatedTranscript = [
          ...transcriptRef.current,
          entry,
        ];

        transcriptRef.current = updatedTranscript;
        setTranscript(updatedTranscript);
      }
    });

    vapi.on("error", (event) => {
      console.error("Vapi error:", event);

      setError("Voice connection failed. Check the browser console.");
      setStatus("idle");
      setAiSpeaking(false);
    });

    return () => {
      vapi.removeAllListeners();
      void vapi.stop();
      vapiRef.current = null;
    };
  }, [publicKey, router]);

  const startInterview = async () => {
    if (!assistantId || !vapiRef.current) {
      setError("Assistant ID or Vapi connection is missing.");
      return;
    }

    try {
      setError("");
      setSessionId("");
      setTranscript([]);
      setEvaluating(false);

      transcriptRef.current = [];
      sessionIdRef.current = null;
      interviewIdRef.current = null;
      sessionTaskRef.current = null;
      callEndedRef.current = false;

      setStatus("connecting");

      // STEP 1: Get the existing session ID.
      const storedSessionId = sessionStorage.getItem(
        "currentInterviewSessionId"
      );

      if (!storedSessionId) {
        throw new Error(
          "No interview session found. Please configure your interview again."
        );
      }

      // STEP 2: Retrieve the saved session and configuration.
      const session = await getSessionRequest(storedSessionId);

      if (!session.configuration) {
        throw new Error("Interview configuration is missing.");
      }

      sessionIdRef.current = session._id;
      interviewIdRef.current = session.interviewId;

      setSessionId(session._id);

      const configuration = session.configuration;

      console.log("Loaded interview configuration:", configuration);

      // STEP 3: Start Vapi with the saved configuration.
      vapiRef.current.setVolume(1);

      await vapiRef.current.start(assistantId, {
        variableValues: {
          interviewType: configuration.type,
          difficulty: configuration.difficulty,
          duration: String(configuration.duration),
          experienceLevel: configuration.experienceLevel,
        },
      });
    } catch (err) {
      console.error("Start interview error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Could not start the interview."
      );

      setStatus("idle");
    }
  };

  const endInterview = () => {
    vapiRef.current?.stop();
    setStatus("idle");
    setAiSpeaking(false);
  };

  return (
    <main className="min-h-screen w-full bg-black p-6 text-white">
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">

        <header className="text-center">
          <h1 className="text-3xl font-bold">Intervue AI</h1>
          <p className="mt-2 text-sm text-zinc-400">
            Your AI technical interviewer
          </p>
        </header>

        <section className="flex flex-col items-center gap-3 rounded-2xl border border-zinc-800 bg-zinc-950 p-8">

          <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-blue-500">
            <span className="text-3xl">🎙️</span>
          </div>

          <p className="font-medium text-zinc-300">
            {status === "idle" && "Ready to start"}
            {status === "connecting" && "Connecting..."}
            {status === "connected" && "Interview in progress"}
          </p>

          {aiSpeaking && (
            <p className="text-sm text-green-400">
              AI is speaking...
            </p>
          )}

          {evaluating && (
            <div className="w-full rounded-lg border border-blue-800 bg-blue-950 p-4 text-center">
              <p className="font-semibold text-blue-300">
                Generating your evaluation...
              </p>
              <p className="mt-1 text-sm text-blue-200">
                Gemini is analyzing your interview answers.
                Please wait.
              </p>
            </div>
          )}

          {status === "idle" ? (
            <button
              onClick={startInterview}
              disabled={evaluating}
              className="w-full rounded-xl bg-blue-600 px-6 py-3 font-semibold hover:bg-blue-700 disabled:opacity-50"
            >
              Start Interview
            </button>
          ) : (
            <button
              onClick={endInterview}
              disabled={status === "connecting"}
              className="w-full rounded-xl bg-red-600 px-6 py-3 font-semibold hover:bg-red-700 disabled:opacity-50"
            >
              End Interview
            </button>
          )}

          {sessionId && (
            <div className="w-full break-all rounded-lg bg-zinc-900 p-3 text-center">
              <p className="text-xs text-zinc-500">Session ID</p>
              <p className="mt-1 text-xs text-zinc-300">
                {sessionId}
              </p>
            </div>
          )}

          {error && (
            <div className="w-full rounded-lg border border-red-800 bg-red-950 p-3 text-sm text-red-300">
              {error}
            </div>
          )}

        </section>

        <section className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5">

          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">
              Interview Transcript
            </h2>

            <span className="text-xs text-zinc-500">
              {transcript.length} messages
            </span>
          </div>

          <div className="flex max-h-96 min-h-32 flex-col gap-3 overflow-y-auto">

            {transcript.length === 0 ? (
              <p className="py-8 text-center text-sm text-zinc-500">
                Your conversation will appear here.
              </p>
            ) : (
              transcript.map((entry, index) => (
                <div
                  key={index}
                  className={`max-w-[85%] rounded-xl p-3 text-sm ${
                    entry.role === "assistant"
                      ? "self-start bg-zinc-800 text-zinc-100"
                      : "self-end bg-blue-600 text-white"
                  }`}
                >
                  <p className="mb-1 text-xs font-semibold opacity-70">
                    {entry.role === "assistant"
                      ? "Intervue AI"
                      : "You"}
                  </p>

                  <p>{entry.text}</p>
                </div>
              ))
            )}

          </div>
        </section>

        <p className="text-center text-xs text-zinc-500">
          Allow microphone access when prompted.
        </p>

      </div>
    </main>
  );
}
