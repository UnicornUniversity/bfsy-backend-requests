export class ApplicationError extends Error {
  constructor(code, details) {
    super(code);
    this.code = code;
    this.details = details;
  }
}
