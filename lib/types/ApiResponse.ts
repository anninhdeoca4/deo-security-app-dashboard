// types/ApiResponse.ts
export interface ApiResponse<T> {
    id: string;
    statusCode: number;
    message: string;
    success: boolean;
    data: T;
    errors: null | string[];
    timestamp: string;
}