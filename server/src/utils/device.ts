import UAParser from "ua-parser-js";

import type {
  DeviceInformation,
  DeviceType,
} from "../modules/account/sessions/account-session.types";

export const getDeviceInformation = (
  userAgent?: string | null,
): DeviceInformation => {
  if (!userAgent) {
    return {
      name: "Unknown device",

      browser: "Unknown browser",

      browserVersion: null,

      operatingSystem: "Unknown OS",

      operatingSystemVersion: null,

      deviceType: "unknown",
    };
  }

  const parser = new UAParser(userAgent.slice(0, 2048));

  const result = parser.getResult();

  const browser = result.browser.name ?? "Unknown browser";

  const operatingSystem = result.os.name ?? "Unknown OS";

  let deviceType: DeviceType = "unknown";

  if (result.device.type === "mobile") {
    deviceType = "mobile";
  } else if (result.device.type === "tablet") {
    deviceType = "tablet";
  } else if (
    !result.device.type &&
    [
      "Windows",
      "Mac OS",
      "Linux",
      "Ubuntu",
      "Chrome OS",
      "Chromium OS",
    ].includes(operatingSystem)
  ) {
    deviceType = "desktop";
  }

  const name =
    browser === "Unknown browser" && operatingSystem === "Unknown OS"
      ? "Unknown device"
      : `${browser} on ${operatingSystem}`;

  return {
    name,

    browser,

    browserVersion: result.browser.version ?? null,

    operatingSystem,

    operatingSystemVersion: result.os.version ?? null,

    deviceType,
  };
};
