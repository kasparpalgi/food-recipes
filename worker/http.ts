export const json = (body: unknown, status = 200) => Response.json(body, { status });

/** For `{name}` in the message. The app translates the message first, then fills them in. */
export type Params = Record<string, string | number>;
export const error = (message: string, status: number, params?: Params) =>
	json({ error: message, params }, status);
