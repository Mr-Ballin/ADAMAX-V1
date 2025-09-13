export type Action = (params: any) => Promise<any>;
export type ActionGroup = Record<string, Action>;