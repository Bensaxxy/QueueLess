import type {
  AxiosResponse,
  InternalAxiosRequestConfig,
} from "axios";

import {
  assertCurrentSession,
  requireSession,
} from "./session-manager";

import {
  combineSessionSignals,
} from "./session-signal";

export const guardSessionRequest = (
  config: InternalAxiosRequestConfig,
): InternalAxiosRequestConfig => {
  if (config.skipSessionGuard) {
    return config;
  }

  if (config.sessionIdentity) {
    assertCurrentSession(
      config.sessionIdentity,
    );

    return config;
  }

  const session = requireSession();

  config.sessionIdentity =
    session.identity;

  config.sessionSignal =
    session.signal;

  const signals: AbortSignal[] = [
    session.signal,
  ];

  if (
    config.signal &&
    config.signal instanceof AbortSignal
  ) {
    signals.push(config.signal);
  }

  config.signal =
    combineSessionSignals(signals);

  return config;
};

export const guardSessionResponse = <
  TResponse extends AxiosResponse,
>(
  response: TResponse,
): TResponse => {
  if (
    response.config.sessionIdentity
  ) {
    assertCurrentSession(
      response.config.sessionIdentity,
    );
  }

  return response;
};