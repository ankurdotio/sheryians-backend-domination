export type ApiFieldError = { field: string; message: string };
export type ApiSuccess<T> = { success: true; message: string; data: T };
export type ApiError = {
  success: false;
  message: string;
  errors: ApiFieldError[];
  stack?: string;
};
