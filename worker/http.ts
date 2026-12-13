export const json = (body: unknown, status = 200) => Response.json(body, { status });
export const error = (message: string, status: number) => json({ error: message }, status);
