declare module "ua-parser-js" {
  interface UAParserResult {
    browser: {
      name?: string;
      version?: string;
    };
    device: {
      type?: string;
    };
    os: {
      name?: string;
      version?: string;
    };
  }

  class UAParser {
    constructor(userAgent?: string);

    getResult(): UAParserResult;
  }

  export default UAParser;
}
