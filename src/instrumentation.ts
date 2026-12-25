import type { Instrumentation } from "next";

// Log route patterns only. Never serialize request URLs, cookies or submitted data.
export const onRequestError: Instrumentation.onRequestError = (
  error,
  request,
  context,
) => {
  console.error(
    JSON.stringify({
      event: "request_error",
      route: context.routePath,
      method: request.method,
      type: context.routeType,
      digest:
        error instanceof Error &&
        "digest" in error &&
        typeof error.digest === "string" &&
        /^[0-9]{1,20}$/.test(error.digest)
          ? error.digest
          : undefined,
    }),
  );
};
