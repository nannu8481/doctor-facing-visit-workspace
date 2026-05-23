export class AppError extends Error {
  public readonly statusCode: number;
  public readonly exposeMessage: boolean;

  constructor(message: string, statusCode = 500, exposeMessage = true) {
    super(message);
    this.statusCode = statusCode;
    this.exposeMessage = exposeMessage;
  }
}

